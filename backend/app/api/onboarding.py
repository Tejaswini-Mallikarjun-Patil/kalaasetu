from fastapi import APIRouter, HTTPException, Depends, UploadFile, File
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import datetime
import base64

from app.api.auth import get_current_vendor
from app.models.vendor import Vendor
from app.models.onboarding import OnboardingSession
from app.models.product import Product
from app.services.onboarding_engine import OnboardingEngine

router = APIRouter()
engine = OnboardingEngine()

REQUIRED_FIELDS = [
    "product_name", "category", "subcategory", "material", "eco_friendly",
    "handmade", "target_buyer", "price_inr", "making_time_hours",
    "customization_available", "platform_preference",
]


class AnswerRequest(BaseModel):
    session_id: str
    answer: str


class StartRequest(BaseModel):
    description: Optional[str] = None


# ---------- Routes ----------

@router.post("/start")
async def start_onboarding(
    req: StartRequest,
    current_vendor: Vendor = Depends(get_current_vendor),
):
    """Start or resume an onboarding session."""
    # Check for existing incomplete session
    session = await OnboardingSession.find_one(
        OnboardingSession.vendor_id == current_vendor.vendor_id,
        OnboardingSession.is_complete == False,
    )

    if not session:
        product = Product(vendor_id=current_vendor.vendor_id)
        await product.insert()

        session = OnboardingSession(
            vendor_id=current_vendor.vendor_id,
            product_id=product.product_id,
            pending_fields=REQUIRED_FIELDS.copy(),
        )
        await session.insert()

    # If description provided, process it
    if req.description:
        result = await engine.process_text_input(session, req.description)
        session.updated_at = datetime.utcnow()
        await session.save()
        return result

    # First question
    question = await engine.get_next_question(session)
    return {
        "session_id": session.session_id,
        "product_id": session.product_id,
        "question": question,
        "step": session.current_step,
        "completed_fields": session.completed_fields,
        "is_complete": session.is_complete,
    }


@router.post("/answer")
async def submit_answer(
    req: AnswerRequest,
    current_vendor: Vendor = Depends(get_current_vendor),
):
    """Submit answer to current onboarding question."""
    session = await OnboardingSession.find_one(
        OnboardingSession.session_id == req.session_id,
        OnboardingSession.vendor_id == current_vendor.vendor_id,
    )
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    result = await engine.process_answer(session, req.answer)
    session.updated_at = datetime.utcnow()
    await session.save()

    # If complete, finalize product
    if session.is_complete:
        await _finalize_product(session)

    return result


@router.post("/upload-image")
async def upload_image(
    session_id: str,
    file: UploadFile = File(...),
    current_vendor: Vendor = Depends(get_current_vendor),
):
    """Upload product image during onboarding."""
    from app.services.vision_service import analyze_product_image

    session = await OnboardingSession.find_one(
        OnboardingSession.session_id == session_id,
        OnboardingSession.vendor_id == current_vendor.vendor_id,
    )
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    contents = await file.read()
    analysis = await analyze_product_image(contents)

    if not analysis.get("is_artisan_product", False):
        return {
            "success": False,
            "message": analysis.get("rejection_reason", "This image does not appear to contain a handmade artisan product. Please upload a clearer image of your craft."),
        }

    # Merge detected fields into session
    detected = analysis.get("detected_fields", {})
    for field, value in detected.items():
        if value and field not in session.completed_fields:
            session.completed_fields[field] = value
            if field in session.pending_fields:
                session.pending_fields.remove(field)

    session.image_analysis = analysis
    session.updated_at = datetime.utcnow()
    await session.save()

    # Get next question
    question = await engine.get_next_question(session)

    return {
        "success": True,
        "detected": detected,
        "question": question,
        "session_id": session_id,
        "is_complete": session.is_complete,
    }


@router.get("/session/{session_id}")
async def get_session(
    session_id: str,
    current_vendor: Vendor = Depends(get_current_vendor),
):
    session = await OnboardingSession.find_one(
        OnboardingSession.session_id == session_id,
        OnboardingSession.vendor_id == current_vendor.vendor_id,
    )
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    return {
        "session_id": session.session_id,
        "product_id": session.product_id,
        "current_step": session.current_step,
        "completed_fields": session.completed_fields,
        "pending_fields": session.pending_fields,
        "is_complete": session.is_complete,
        "conversation_history": session.conversation_history[-10:],
    }


async def _finalize_product(session: OnboardingSession):
    """Save completed fields to Product document with type coercion."""
    from app.services.onboarding_engine import _coerce_value

    product = await Product.find_one(Product.product_id == session.product_id)
    if not product:
        return

    cf = session.completed_fields

    def _bool(key: str, default: bool) -> bool:
        v = cf.get(key, default)
        if isinstance(v, bool):
            return v
        return _coerce_value(key, str(v))

    def _float(key: str) -> float | None:
        v = cf.get(key)
        if v is None:
            return None
        if isinstance(v, (int, float)):
            return float(v)
        return _coerce_value(key, str(v))

    def _list(key: str) -> list:
        v = cf.get(key, [])
        if isinstance(v, list):
            return v
        return _coerce_value(key, str(v))

    product.product_name              = cf.get("product_name")
    product.category                  = cf.get("category")
    product.subcategory               = cf.get("subcategory")
    product.material                  = cf.get("material")
    product.eco_friendly              = _bool("eco_friendly", False)
    product.handmade                  = _bool("handmade", True)
    product.target_buyer              = cf.get("target_buyer")
    product.price_inr                 = _float("price_inr")
    product.making_time_hours         = _float("making_time_hours")
    product.customization_available   = _bool("customization_available", False)
    product.platform_fit              = _list("platform_preference")
    product.is_published              = True
    product.updated_at                = datetime.utcnow()
    await product.save()

