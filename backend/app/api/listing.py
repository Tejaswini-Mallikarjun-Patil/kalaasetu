from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, List, Dict

from app.api.auth import get_current_vendor
from app.models.vendor import Vendor
from app.models.product import Product
from app.services.listing_service import ListingService

router = APIRouter()
listing_svc = ListingService()


class ListingRequest(BaseModel):
    product_id: Optional[str] = None
    # Direct input
    product_name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    material: Optional[str] = None
    eco_friendly: bool = False
    price_inr: Optional[float] = None
    tags: List[str] = []
    language: str = "English"


class ListingResponse(BaseModel):
    etsy_title: str
    etsy_description: str
    etsy_tags: List[str]
    instagram_caption: str
    whatsapp_message: str
    kannada_caption: Optional[str] = None


@router.post("/generate", response_model=ListingResponse)
async def generate_listing(
    req: ListingRequest,
    current_vendor: Vendor = Depends(get_current_vendor),
):
    """Generate marketplace-ready listings using Groq LLM."""
    product_data = {}

    if req.product_id:
        product = await Product.find_one(Product.product_id == req.product_id)
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        product_data = {
            "product_name": product.product_name or "Handmade Artisan Product",
            "description": product.description or "",
            "category": product.category or "",
            "material": product.material or "",
            "eco_friendly": product.eco_friendly,
            "price_inr": product.price_inr or 0,
            "tags": product.tags,
            "language": req.language,
        }
    else:
        product_data = {
            "product_name": req.product_name or "Handmade Artisan Product",
            "description": req.description or "",
            "category": req.category or "",
            "material": req.material or "",
            "eco_friendly": req.eco_friendly,
            "price_inr": req.price_inr or 0,
            "tags": req.tags,
            "language": req.language,
        }

    listings = await listing_svc.generate(product_data)

    # Save to product
    if req.product_id and product:
        product.listings = listings
        await product.save()

    return ListingResponse(**listings)
