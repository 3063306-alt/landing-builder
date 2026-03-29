from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime


class UserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: str
    email: str
    username: str
    is_pro: bool
    created_at: datetime


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[str] = None


class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = None


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    domain: Optional[str] = None
    settings: Optional[Dict[str, Any]] = None


class ProjectResponse(BaseModel):
    id: str
    user_id: str
    name: str
    description: Optional[str]
    domain: Optional[str]
    created_at: datetime
    updated_at: datetime


class BlockData(BaseModel):
    type: str
    content: Dict[str, Any]
    order: int


class PageCreate(BaseModel):
    project_id: str
    slug: str
    title: str


class PageUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    blocks: Optional[List[Dict[str, Any]]] = None
    seo: Optional[Dict[str, Any]] = None
    is_published: Optional[bool] = None


class PageResponse(BaseModel):
    id: str
    project_id: str
    slug: str
    title: str
    blocks: List[Dict[str, Any]]
    seo: Dict[str, Any]
    is_published: bool
    created_at: datetime
    updated_at: datetime


class AnalyticsEvent(BaseModel):
    page_id: str
    event_type: str
    event_data: Dict[str, Any] = {}
    visitor_id: Optional[str] = None


class AIGenerateRequest(BaseModel):
    prompt: str
    block_type: Optional[str] = "text"
    context: Optional[Dict[str, Any]] = None


class AIGenerateResponse(BaseModel):
    content: Dict[str, Any]
    model: str
