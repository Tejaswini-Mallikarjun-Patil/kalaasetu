from beanie import Document
from pydantic import Field
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid


class OnboardingSession(Document):
    session_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    vendor_id: str
    product_id: Optional[str] = None
    current_step: int = 0
    completed_fields: Dict[str, Any] = {}
    pending_fields: List[str] = []
    conversation_history: List[Dict[str, str]] = []
    image_analysis: Optional[Dict[str, Any]] = None
    is_complete: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "onboarding_sessions"
