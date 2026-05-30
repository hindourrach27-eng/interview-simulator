from datetime import datetime
from typing import Optional, Literal

from pydantic import BaseModel, EmailStr


RoleType = Literal["user", "admin"]


class UserBase(BaseModel):
    email: EmailStr
    role: RoleType = "user"


class UserCreate(BaseModel):
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(UserBase):
    id: str
    created_at: datetime


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[str] = None
    role: Optional[RoleType] = None
