from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional

from app.api.auth import get_current_vendor
from app.models.vendor import Vendor
from app.services.vision_service import analyze_product_image

router = APIRouter()


class VisionResponse(BaseModel):
    is_artisan_product: bool
    rejection_reason: Optional[str] = None
    product_name: Optional[str] = None
    category: Optional[str] = None
    subcategory: Optional[str] = None
    material: Optional[str] = None
    eco_friendly: Optional[bool] = None
    handmade: Optional[bool] = None
    description: Optional[str] = None
    tags: Optional[list] = None
    confidence: Optional[float] = None


@router.post("/analyze", response_model=VisionResponse)
async def analyze_image(
    file: UploadFile = File(...),
    current_vendor: Vendor = Depends(get_current_vendor),
):
    """Analyze product image using Gemini Vision API."""
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image files are accepted")

    contents = await file.read()
    result = await analyze_product_image(contents)

    return VisionResponse(
        is_artisan_product=result.get("is_artisan_product", False),
        rejection_reason=result.get("rejection_reason"),
        product_name=result.get("detected_fields", {}).get("product_name"),
        category=result.get("detected_fields", {}).get("category"),
        subcategory=result.get("detected_fields", {}).get("subcategory"),
        material=result.get("detected_fields", {}).get("material"),
        eco_friendly=result.get("detected_fields", {}).get("eco_friendly"),
        handmade=result.get("detected_fields", {}).get("handmade"),
        description=result.get("detected_fields", {}).get("description"),
        tags=result.get("detected_fields", {}).get("tags", []),
        confidence=result.get("confidence", 0.85),
    )
