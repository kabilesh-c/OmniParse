from pydantic import BaseModel
from datetime import datetime

class UserOut(BaseModel):
    id: str
    full_name: str
    email: str
    is_active: bool
    is_verified: bool
    created_at: datetime
    
    class Config:
        from_attributes = True
