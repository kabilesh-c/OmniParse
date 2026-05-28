from fastapi import Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.core.database import get_db
from app.core.security import decode_token
from app.models.user import User
from app.schemas.user import UserOut

async def get_current_user(
    token: str,
    db: AsyncSession = Depends(get_db)
) -> UserOut:
    """Get current authenticated user"""
    credential_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid authentication credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    if not token.startswith("Bearer "):
        raise credential_exception
    
    token = token[7:]  # Remove "Bearer " prefix
    
    payload = decode_token(token)
    if payload is None:
        raise credential_exception
    
    token_type = payload.get("type")
    if token_type != "access":
        raise credential_exception
    
    user_id: str = payload.get("sub")
    if user_id is None:
        raise credential_exception
    
    # Get user from database
    result = await db.execute(
        select(User).where(User.id == user_id).where(User.is_active == True)
    )
    user = result.scalar_one_or_none()
    
    if user is None:
        raise credential_exception
    
    return UserOut.model_validate(user)
