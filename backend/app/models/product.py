from beanie import Document
from pydantic import Field, field_validator
from typing import Optional, List, Any
from datetime import datetime
import uuid
import re


def _to_bool(v: Any) -> bool:
    """Coerce any value to bool — handles strings like 'Fully handmade', 'Yes', etc."""
    if isinstance(v, bool):
        return v
    if isinstance(v, (int, float)):
        return bool(v)
    lower = str(v).lower().strip()
    return lower not in {"no", "false", "0", "partly", "machine", "partly machine-made", "none", ""}


def _to_list(v: Any) -> List[str]:
    """Coerce any value to List[str] — handles plain strings, comma-separated, etc."""
    if isinstance(v, list):
        return [str(i) for i in v]
    if v is None:
        return []
    # Split on commas or slashes
    parts = [p.strip() for p in re.split(r"[,/]+", str(v)) if p.strip()]
    return parts if parts else []


class Product(Document):
    product_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    vendor_id: str
    product_name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    subcategory: Optional[str] = None
    material: Optional[str] = None
    eco_friendly: bool = False
    handmade: bool = True
    tags: List[str] = []
    price_inr: Optional[float] = None
    predicted_price_min: Optional[float] = None
    predicted_price_max: Optional[float] = None
    demand_level: Optional[str] = None  # Low / Medium / High
    demand_score: Optional[float] = None
    eco_score: Optional[float] = None
    undervaluation_score: Optional[float] = None
    platform_fit: List[str] = []
    making_time_hours: Optional[float] = None
    quantity_available: Optional[int] = None
    customization_available: bool = False
    target_buyer: Optional[str] = None
    image_url: Optional[str] = None
    image_analysis: Optional[dict] = None
    shap_values: Optional[dict] = None
    listings: Optional[dict] = None  # Etsy, Instagram, WhatsApp, Kannada
    review_count: int = 0
    rating: float = 0.0
    is_published: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    # ── Validators: coerce bad data coming from MongoDB ──────────────────────
    @field_validator("eco_friendly", "handmade", "customization_available", mode="before")
    @classmethod
    def coerce_bool(cls, v: Any) -> bool:
        return _to_bool(v)

    @field_validator("platform_fit", "tags", mode="before")
    @classmethod
    def coerce_list(cls, v: Any) -> List[str]:
        return _to_list(v)

    @field_validator("price_inr", "making_time_hours", "predicted_price_min",
                     "predicted_price_max", "demand_score", "eco_score",
                     "undervaluation_score", mode="before")
    @classmethod
    def coerce_float(cls, v: Any) -> Optional[float]:
        if v is None:
            return None
        try:
            return float(v)
        except (ValueError, TypeError):
            nums = re.findall(r"[\d.]+", str(v))
            return float(nums[0]) if nums else None

    class Settings:
        name = "products"
