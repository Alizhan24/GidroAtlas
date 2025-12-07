from sqlalchemy import Column, Integer, String, Float, Boolean, Date, Enum as SQLEnum
from sqlalchemy.dialects.postgresql import UUID
import uuid
import enum
from app.database import Base


class UserRole(str, enum.Enum):
    GUEST = "guest"
    EXPERT = "expert"


class ResourceType(str, enum.Enum):
    LAKE = "озеро"
    CANAL = "канал"
    RESERVOIR = "водохранилище"


class WaterType(str, enum.Enum):
    FRESH = "пресная"
    SALT = "непресная"


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    login = Column(String, unique=True, nullable=False, index=True)
    password_hash = Column(String, nullable=False)
    role = Column(SQLEnum(UserRole), nullable=False, default=UserRole.GUEST)


class WaterResource(Base):
    __tablename__ = "water_resources"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False, index=True)
    region = Column(String, nullable=False, index=True)
    resource_type = Column(SQLEnum(ResourceType), nullable=False)
    water_type = Column(SQLEnum(WaterType), nullable=False)
    fauna = Column(Boolean, nullable=False, default=False)
    passport_date = Column(Date, nullable=True)
    technical_condition = Column(Integer, nullable=False)  # 1-5
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    pdf_url = Column(String, nullable=True)

