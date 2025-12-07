from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database import get_db
from app.models import WaterResource, ResourceType, WaterType
from app.schemas import WaterResourceResponse
from app.dependencies import get_current_expert
from app.utils.priority import calculate_priority_score, classify_priority
from app.utils.risk_analysis import calculate_risk_probability

router = APIRouter(prefix="/api/objects", tags=["priority"])


@router.get("/priority", response_model=list[WaterResourceResponse])
async def get_priority_list(
    region: Optional[str] = None,
    resource_type: Optional[ResourceType] = None,
    water_type: Optional[WaterType] = None,
    fauna: Optional[bool] = None,
    technical_condition: Optional[int] = Query(None, ge=1, le=5),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_expert)
):
    """Get list of objects with priority scores (expert only)"""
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
    if technical_condition:
        query = query.filter(WaterResource.technical_condition == technical_condition)
    
    # Sort by priority (highest first)
    objects = query.all()
    
    # Calculate priority and sort
    result_items = []
    for obj in objects:
        priority_score = calculate_priority_score(obj.technical_condition, obj.passport_date)
        priority_level = classify_priority(priority_score)
        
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
    
    # Sort by priority score (descending)
    result_items.sort(key=lambda x: x.priority_score or 0, reverse=True)
    
    return result_items

