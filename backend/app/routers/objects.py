from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from typing import Optional, List
from datetime import date
from app.database import get_db
from app.models import WaterResource, ResourceType, WaterType, UserRole
from app.schemas import WaterResourceResponse, WaterResourceListResponse
from app.dependencies import get_current_user
from app.utils.priority import calculate_priority_score, classify_priority
from app.utils.risk_analysis import calculate_risk_probability, get_risk_analysis_text
from app.utils.inspection_plan import generate_inspection_plan

router = APIRouter(prefix="/api/objects", tags=["objects"])


@router.get("", response_model=WaterResourceListResponse)
async def get_objects(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    region: Optional[str] = None,
    resource_type: Optional[ResourceType] = None,
    water_type: Optional[WaterType] = None,
    fauna: Optional[bool] = None,
    passport_date_from: Optional[date] = None,
    passport_date_to: Optional[date] = None,
    technical_condition: Optional[int] = Query(None, ge=1, le=5),
    sort_by: Optional[str] = Query(None),
    sort_order: Optional[str] = Query("asc", regex="^(asc|desc)$"),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get list of water resources with filtering, sorting and pagination"""
    query = db.query(WaterResource)
    
    # Apply filters
    if region:
        query = query.filter(WaterResource.region == region)
    if resource_type:
        # Handle both enum and string values (for SQLite compatibility)
        resource_type_value = resource_type.value if hasattr(resource_type, 'value') else resource_type
        query = query.filter(WaterResource.resource_type == resource_type_value)
    if water_type:
        # Handle both enum and string values (for SQLite compatibility)
        water_type_value = water_type.value if hasattr(water_type, 'value') else water_type
        query = query.filter(WaterResource.water_type == water_type_value)
    if fauna is not None:
        query = query.filter(WaterResource.fauna == fauna)
    if passport_date_from:
        query = query.filter(
            or_(
                WaterResource.passport_date >= passport_date_from,
                WaterResource.passport_date.is_(None)
            )
        )
    if passport_date_to:
        query = query.filter(
            or_(
                WaterResource.passport_date <= passport_date_to,
                WaterResource.passport_date.is_(None)
            )
        )
    if technical_condition:
        query = query.filter(WaterResource.technical_condition == technical_condition)
    
    # Get total count
    total = query.count()
    
    # Apply sorting
    if sort_by:
        sort_column = getattr(WaterResource, sort_by, None)
        if sort_column is not None:
            if sort_order == "desc":
                query = query.order_by(sort_column.desc())
            else:
                query = query.order_by(sort_column.asc())
    
    # Apply pagination
    offset = (page - 1) * page_size
    objects = query.offset(offset).limit(page_size).all()
    
    # Calculate priority for each object
    result_items = []
    for obj in objects:
        priority_score = calculate_priority_score(obj.technical_condition, obj.passport_date)
        priority_level = classify_priority(priority_score)
        
        # Convert string resource_type and water_type to enum if needed
        resource_type = ResourceType(obj.resource_type) if isinstance(obj.resource_type, str) else obj.resource_type
        water_type = WaterType(obj.water_type) if isinstance(obj.water_type, str) else obj.water_type
        
        # Calculate risk probability (only for experts)
        risk_probability = None
        if current_user.role == UserRole.EXPERT:
            risk_probability = calculate_risk_probability(
                obj.technical_condition,
                obj.passport_date,
                resource_type,
                water_type,
                obj.fauna,
                obj.region
            )
        
        obj_dict = {
            "id": obj.id,
            "name": obj.name,
            "region": obj.region,
            "resource_type": resource_type,
            "water_type": water_type,
            "fauna": obj.fauna,
            "passport_date": obj.passport_date,
            "technical_condition": obj.technical_condition,
            "latitude": obj.latitude,
            "longitude": obj.longitude,
            "pdf_url": obj.pdf_url,
            "priority_score": priority_score,
            "priority_level": priority_level,
            "risk_probability": risk_probability,
            "risk_analysis": None  # Only for detailed view
        }
        result_items.append(WaterResourceResponse(**obj_dict))
    
    return {
        "items": result_items,
        "total": total,
        "page": page,
        "page_size": page_size
    }


@router.get("/{object_id}", response_model=WaterResourceResponse)
async def get_object(
    object_id: str,  # Accept string for SQLite compatibility
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get detailed information about a specific water resource"""
    obj = db.query(WaterResource).filter(WaterResource.id == object_id).first()
    
    if not obj:
        raise HTTPException(status_code=404, detail="Object not found")
    
    priority_score = calculate_priority_score(obj.technical_condition, obj.passport_date)
    priority_level = classify_priority(priority_score)
    
    # Convert string resource_type and water_type to enum if needed
    resource_type = ResourceType(obj.resource_type) if isinstance(obj.resource_type, str) else obj.resource_type
    water_type = WaterType(obj.water_type) if isinstance(obj.water_type, str) else obj.water_type
    
    # Calculate risk probability (only for experts)
    risk_probability = None
    risk_analysis = None
    if current_user.role == UserRole.EXPERT:
        risk_probability = calculate_risk_probability(
            obj.technical_condition,
            obj.passport_date,
            resource_type,
            water_type,
            obj.fauna,
            obj.region
        )
        
        # Get risk analysis text if probability calculated
        if risk_probability is not None:
            risk_analysis = get_risk_analysis_text(
                obj.technical_condition,
                obj.passport_date,
                resource_type,
                water_type,
                obj.fauna,
                obj.region,
                risk_probability
            )
    
    return WaterResourceResponse(
        id=obj.id,
        name=obj.name,
        region=obj.region,
        resource_type=resource_type,
        water_type=water_type,
        fauna=obj.fauna,
        passport_date=obj.passport_date,
        technical_condition=obj.technical_condition,
        latitude=obj.latitude,
        longitude=obj.longitude,
        pdf_url=obj.pdf_url,
        priority_score=priority_score,
        priority_level=priority_level,
        risk_probability=risk_probability,
        risk_analysis=risk_analysis
    )


@router.get("/{object_id}/passport")
async def get_passport(
    object_id: str,  # Accept string for SQLite compatibility
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get passport PDF URL for an object"""
    obj = db.query(WaterResource).filter(WaterResource.id == object_id).first()
    
    if not obj:
        raise HTTPException(status_code=404, detail="Object not found")
    
    if obj.pdf_url:
        return {"pdf_url": obj.pdf_url, "available": True}
    else:
        return {"pdf_url": None, "available": False, "message": "Passport not available"}


@router.get("/{object_id}/inspection-plan")
async def get_inspection_plan(
    object_id: str,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Generate inspection plan for an object (expert only)"""
    # Check if user is expert
    if current_user.role != UserRole.EXPERT:
        raise HTTPException(status_code=403, detail="Only experts can generate inspection plans")
    
    obj = db.query(WaterResource).filter(WaterResource.id == object_id).first()
    
    if not obj:
        raise HTTPException(status_code=404, detail="Object not found")
    
    # Convert string resource_type and water_type to enum if needed
    resource_type = ResourceType(obj.resource_type) if isinstance(obj.resource_type, str) else obj.resource_type
    water_type = WaterType(obj.water_type) if isinstance(obj.water_type, str) else obj.water_type
    
    # Calculate risk probability
    risk_probability = calculate_risk_probability(
        obj.technical_condition,
        obj.passport_date,
        resource_type,
        water_type,
        obj.fauna,
        obj.region
    )
    
    # Generate inspection plan
    plan = generate_inspection_plan(
        obj.name,
        obj.technical_condition,
        obj.passport_date,
        resource_type,
        water_type,
        obj.fauna,
        obj.region,
        risk_probability
    )
    
    if not plan:
        raise HTTPException(
            status_code=503, 
            detail="Inspection plan generation is not available. Please configure OPENAI_API_KEY."
        )
    
    return {"plan": plan, "object_name": obj.name}

