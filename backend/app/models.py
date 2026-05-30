from datetime import datetime
from typing import Optional, Literal

from bson import ObjectId
from pydantic import BaseModel, EmailStr, Field, field_validator


RoleType = Literal["user", "admin"]


class UserInDB(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    email: EmailStr
    hashed_password: str
    role: RoleType = "user"
    created_at: datetime = Field(default_factory=datetime.utcnow)

    # Convert MongoDB ObjectId -> string
    @field_validator("id", mode="before")
    @classmethod
    def convert_objectid(cls, v):
        if isinstance(v, ObjectId):
            return str(v)
        return v

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True