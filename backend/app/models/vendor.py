from beanie import Document
from pydantic import EmailStr, Field
from typing import Optional, List, Annotated
from datetime import datetime
import uuid


class Vendor(Document):
    vendor_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    hashed_password: str
    vendor_name: str
    location: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    language: str = "English"
    artisan_category: Optional[str] = None
    years_experience: Optional[int] = None
    products_sold: int = 0
    preferred_platforms: List[str] = []
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    eco_specialization: Optional[str] = None
    average_rating: float = 0.0
    onboarding_complete: bool = False
    onboarding_step: int = 0
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "vendors"
        indexes = [
            [("email", 1)],  # unique index handled by MongoDB
        ]
