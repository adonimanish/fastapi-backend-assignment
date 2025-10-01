from pydantic import BaseModel, EmailStr
from typing import Optional

# -------- User Schemas --------
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str  # plain password (will be hashed)

class UserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr
    role: str

    class Config:
        orm_mode = True

# -------- Item Schemas --------
class ItemCreate(BaseModel):
    title: str
    description: Optional[str] = None

class ItemResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    owner_id: int

    class Config:
        orm_mode = True

# -------- Task Schemas --------
class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None

class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    assigned_to: int

    class Config:
        orm_mode = True

# -------- Token Schemas --------
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: str
    role: str

