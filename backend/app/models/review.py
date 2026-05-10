from beanie import Document
from pydantic import Field
from typing import Optional
from datetime import datetime
import uuid


class Review(Document):
    review_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    vendor_id: str
    product_id: Optional[str] = None
    reviewer_name: str
    review_text: str
    rating: float  # 1-5
    product_category: Optional[str] = None
    buyer_sentiment: Optional[str] = None  # Positive / Neutral / Negative
    platform: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "reviews"
