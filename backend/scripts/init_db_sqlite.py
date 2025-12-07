"""
Script to initialize SQLite database with mock data
Run this after creating database: python -m scripts.init_db_sqlite
"""
import sys
import os
import uuid
from datetime import date
from sqlalchemy.orm import Session

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app.database import SessionLocal, engine
from app.models import Base, User, WaterResource, UserRole, ResourceType, WaterType
from app.auth import get_password_hash


def init_db():
    """Initialize database with tables and mock data"""
    # Create tables
    Base.metadata.create_all(bind=engine)
    
    db: Session = SessionLocal()
    
    try:
        # Create users
        if db.query(User).count() == 0:
            guest_user = User(
                id=str(uuid.uuid4()),
                login="guest",
                password_hash=get_password_hash("guest"),
                role=UserRole.GUEST
            )
            expert_user = User(
                id=str(uuid.uuid4()),
                login="expert",
                password_hash=get_password_hash("expert"),
                role=UserRole.EXPERT
            )
            db.add(guest_user)
            db.add(expert_user)
            db.commit()
            print("Created users: guest/guest and expert/expert")
        
        # Create sample water resources
        if db.query(WaterResource).count() == 0:
            sample_resources = [
                WaterResource(
                    id=str(uuid.uuid4()),
                    name="Озеро Балхаш",
                    region="Алматинская область",
                    resource_type=ResourceType.LAKE,
                    water_type=WaterType.SALT,
                    fauna=True,
                    passport_date=date(2020, 5, 15),
                    technical_condition=3,
                    latitude=46.8,
                    longitude=75.0,
                    pdf_url=None
                ),
                WaterResource(
                    id=str(uuid.uuid4()),
                    name="Капчагайское водохранилище",
                    region="Алматинская область",
                    resource_type=ResourceType.RESERVOIR,
                    water_type=WaterType.FRESH,
                    fauna=True,
                    passport_date=date(2018, 3, 20),
                    technical_condition=2,
                    latitude=43.9,
                    longitude=77.1,
                    pdf_url=None
                ),
                WaterResource(
                    id=str(uuid.uuid4()),
                    name="Канал Иртыш-Караганда",
                    region="Карагандинская область",
                    resource_type=ResourceType.CANAL,
                    water_type=WaterType.FRESH,
                    fauna=False,
                    passport_date=date(2015, 8, 10),
                    technical_condition=4,
                    latitude=49.8,
                    longitude=73.1,
                    pdf_url=None
                ),
                WaterResource(
                    id=str(uuid.uuid4()),
                    name="Озеро Каспийское море",
                    region="Мангистауская область",
                    resource_type=ResourceType.LAKE,
                    water_type=WaterType.SALT,
                    fauna=True,
                    passport_date=date(2022, 1, 5),
                    technical_condition=1,
                    latitude=46.5,
                    longitude=51.0,
                    pdf_url=None
                ),
                WaterResource(
                    id=str(uuid.uuid4()),
                    name="Водохранилище Бухтарминское",
                    region="Восточно-Казахстанская область",
                    resource_type=ResourceType.RESERVOIR,
                    water_type=WaterType.FRESH,
                    fauna=True,
                    passport_date=date(2010, 6, 1),
                    technical_condition=5,
                    latitude=49.0,
                    longitude=84.0,
                    pdf_url=None
                ),
                WaterResource(
                    id=str(uuid.uuid4()),
                    name="Озеро Алаколь",
                    region="Алматинская область",
                    resource_type=ResourceType.LAKE,
                    water_type=WaterType.SALT,
                    fauna=True,
                    passport_date=date(2019, 9, 12),
                    technical_condition=2,
                    latitude=46.2,
                    longitude=81.5,
                    pdf_url=None
                ),
                WaterResource(
                    id=str(uuid.uuid4()),
                    name="Канал Шардара",
                    region="Туркестанская область",
                    resource_type=ResourceType.CANAL,
                    water_type=WaterType.FRESH,
                    fauna=False,
                    passport_date=date(2012, 4, 25),
                    technical_condition=4,
                    latitude=41.3,
                    longitude=67.9,
                    pdf_url=None
                ),
                WaterResource(
                    id=str(uuid.uuid4()),
                    name="Водохранилище Шардаринское",
                    region="Туркестанская область",
                    resource_type=ResourceType.RESERVOIR,
                    water_type=WaterType.FRESH,
                    fauna=True,
                    passport_date=date(2008, 11, 30),
                    technical_condition=5,
                    latitude=41.2,
                    longitude=67.9,
                    pdf_url=None
                ),
            ]
            
            for resource in sample_resources:
                db.add(resource)
            
            db.commit()
            print(f"Created {len(sample_resources)} sample water resources")
        
        print("Database initialized successfully!")
        
    except Exception as e:
        db.rollback()
        print(f"Error initializing database: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    init_db()
