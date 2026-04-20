from pydantic import BaseModel, EmailStr
from datetime import datetime


class RegisterRequest(BaseModel):
    username: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    username: str
    email: str
    steam_id: str | None
    avatar_url: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class NoteCreate(BaseModel):
    title: str
    content: str
    game: str | None = None


class NoteOut(NoteCreate):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class WishRecordOut(BaseModel):
    id: int
    game: str
    banner_type: str
    item_name: str
    item_type: str
    rarity: int
    wish_number: int
    pulled_at: datetime

    model_config = {"from_attributes": True}


class WishImportRequest(BaseModel):
    game: str
    url: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
