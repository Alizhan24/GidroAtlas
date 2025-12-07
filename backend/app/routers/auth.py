from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, UserRole
from app.schemas import UserLogin, TokenResponse, UserResponse
from app.auth import verify_password, create_access_token
from datetime import timedelta
from app.config import settings

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=TokenResponse)
async def login(credentials: UserLogin, db: Session = Depends(get_db)):
    """Login endpoint - returns JWT token with user role"""
    user = db.query(User).filter(User.login == credentials.login).first()
    
    if not user or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect login or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES)
    # Handle both enum and string role values (for SQLite compatibility)
    user_role = user.role.value if hasattr(user.role, 'value') else user.role
    role_enum = UserRole(user_role) if isinstance(user_role, str) else user.role
    
    access_token = create_access_token(
        data={"sub": user.login, "role": user_role},
        expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": role_enum
    }


@router.post("/logout")
async def logout():
    """Logout endpoint - token invalidation handled on frontend"""
    return {"message": "Successfully logged out"}

