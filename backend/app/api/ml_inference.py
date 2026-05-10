from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, List, Dict, Any

from app.api.auth import get_current_vendor
from app.models.vendor import Vendor
from app.models.product import Product
from app.services.ml_service import MLService

router = APIRouter()
ml_service = MLService()


class PredictRequest(BaseModel):
    product_id: Optional[str] = None
    # Or provide fields directly
    category: Optional[str] = None
    subcategory: Optional[str] = None
    material: Optional[str] = None
    eco_friendly: bool = False
    handmade: bool = True
    description: Optional[str] = None
    making_time_hours: Optional[float] = None
    target_buyer: Optional[str] = None
    platform: Optional[str] = None


class PredictionResponse(BaseModel):
    price_min: float
    price_max: float
    price_recommended: float
    demand_level: str
    demand_score: float
    eco_score: float
    undervaluation_score: float
    platform_fit: List[str]
    shap_values: Dict[str, float]
    top_features: List[Dict[str, Any]]
    insights: List[str]
    confidence: float


@router.post("/predict", response_model=PredictionResponse)
async def predict(
    req: PredictRequest,
    current_vendor: Vendor = Depends(get_current_vendor),
):
    """Run ML prediction pipeline: price + demand + SHAP + insights."""
    features = {}

    if req.product_id:
        product = await Product.find_one(Product.product_id == req.product_id)
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        features = {
            "category": product.category,
            "subcategory": product.subcategory,
            "material": product.material,
            "eco_friendly": product.eco_friendly,
            "handmade": product.handmade,
            "description": product.description or "",
            "making_time_hours": product.making_time_hours or 0,
            "target_buyer": product.target_buyer or "",
        }
    else:
        features = {
            "category": req.category,
            "subcategory": req.subcategory,
            "material": req.material,
            "eco_friendly": req.eco_friendly,
            "handmade": req.handmade,
            "description": req.description or "",
            "making_time_hours": req.making_time_hours or 0,
            "target_buyer": req.target_buyer or "",
        }

    result = ml_service.predict(features)

    # Save SHAP values back to product if product_id provided
    if req.product_id and product:
        product.predicted_price_min = result["price_min"]
        product.predicted_price_max = result["price_max"]
        product.demand_level = result["demand_level"]
        product.demand_score = result["demand_score"]
        product.eco_score = result["eco_score"]
        product.undervaluation_score = result["undervaluation_score"]
        product.shap_values = result["shap_values"]
        await product.save()

    return PredictionResponse(**result)


@router.get("/insights/{product_id}")
async def get_insights(
    product_id: str,
    current_vendor: Vendor = Depends(get_current_vendor),
):
    """Get stored ML insights for a product."""
    product = await Product.find_one(
        Product.product_id == product_id,
        Product.vendor_id == current_vendor.vendor_id,
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    return {
        "product_id": product_id,
        "price_range": {
            "min": product.predicted_price_min,
            "max": product.predicted_price_max,
        },
        "demand_level": product.demand_level,
        "demand_score": product.demand_score,
        "eco_score": product.eco_score,
        "undervaluation_score": product.undervaluation_score,
        "shap_values": product.shap_values,
    }
