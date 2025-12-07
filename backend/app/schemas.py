from pydantic import BaseModel, Field
from typing import Optional
from datetime import date
from uuid import UUID
from app.models import UserRole, ResourceType, WaterType


# User Schemas
class UserLogin(BaseModel):
    login: str
    password: str


class UserResponse(BaseModel):
    id: UUID | str  # Support both UUID and string (for SQLite)
    login: str
    role: UserRole

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: UserRole


# Water Resource Schemas
class WaterResourceBase(BaseModel):
    name: str
    region: str
    resource_type: ResourceType
    water_type: WaterType
    fauna: bool = False
    passport_date: Optional[date] = None
    technical_condition: int = Field(..., ge=1, le=5)
    latitude: float
    longitude: float
    pdf_url: Optional[str] = None


class WaterResourceCreate(WaterResourceBase):
    pass


class WaterResourceResponse(WaterResourceBase):
    id: UUID | str  # Support both UUID and string (for SQLite)
    priority_score: Optional[float] = None
    priority_level: Optional[str] = None  # "High", "Medium", "Low"
    risk_probability: Optional[float] = None  # Risk prediction: 0.0-1.0
    risk_analysis: Optional[str] = None  # Risk analysis text

    class Config:
        from_attributes = True


class WaterResourceListResponse(BaseModel):
    items: list[WaterResourceResponse]
    total: int
    page: int
    page_size: int

