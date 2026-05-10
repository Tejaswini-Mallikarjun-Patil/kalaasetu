from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

from app.api.auth import get_current_vendor
from app.models.vendor import Vendor
from app.models.product import Product
from app.models.review import Review

router = APIRouter()


class ProfileUpdateRequest(BaseModel):
    vendor_name: Optional[str] = None
    location: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    language: Optional[str] = None
    artisan_category: Optional[str] = None
    years_experience: Optional[int] = None
    preferred_platforms: Optional[List[str]] = None
    bio: Optional[str] = None
    eco_specialization: Optional[str] = None


@router.get("/profile")
async def get_profile(current_vendor: Vendor = Depends(get_current_vendor)):
    """Get current vendor's full profile."""
    products = await Product.find(
        Product.vendor_id == current_vendor.vendor_id
    ).to_list()
    reviews = await Review.find(
        Review.vendor_id == current_vendor.vendor_id
    ).to_list()

    return {
        "vendor_id": current_vendor.vendor_id,
        "email": current_vendor.email,
        "vendor_name": current_vendor.vendor_name,
        "location": current_vendor.location,
        "city": current_vendor.city,
        "state": current_vendor.state,
        "language": current_vendor.language,
        "artisan_category": current_vendor.artisan_category,
        "years_experience": current_vendor.years_experience,
        "products_sold": current_vendor.products_sold,
        "preferred_platforms": current_vendor.preferred_platforms,
        "bio": current_vendor.bio,
        "eco_specialization": current_vendor.eco_specialization,
        "average_rating": current_vendor.average_rating,
        "onboarding_complete": current_vendor.onboarding_complete,
        "onboarding_step": current_vendor.onboarding_step,
        "total_products": len(products),
        "total_reviews": len(reviews),
    }


@router.patch("/profile")
async def update_profile(
    req: ProfileUpdateRequest,
    current_vendor: Vendor = Depends(get_current_vendor),
):
    """Update vendor profile fields."""
    update_data = req.model_dump(exclude_none=True)
    for field, value in update_data.items():
        setattr(current_vendor, field, value)
    current_vendor.updated_at = datetime.utcnow()
    await current_vendor.save()
    return {"message": "Profile updated successfully"}


@router.get("/dashboard")
async def get_dashboard(current_vendor: Vendor = Depends(get_current_vendor)):
    """Get vendor dashboard summary data."""
    products = await Product.find(
        Product.vendor_id == current_vendor.vendor_id,
        Product.is_published == True,
    ).to_list()

    all_products = await Product.find(
        Product.vendor_id == current_vendor.vendor_id
    ).to_list()

    reviews = await Review.find(
        Review.vendor_id == current_vendor.vendor_id
    ).to_list()

    # Aggregate stats
    total_value = sum(p.price_inr or 0 for p in products)
    avg_eco_score = (
        sum(p.eco_score or 0 for p in products) / len(products) if products else 0
    )
    demand_distribution = {"Low": 0, "Medium": 0, "High": 0}
    for p in products:
        if p.demand_level in demand_distribution:
            demand_distribution[p.demand_level] += 1

    recent_products = sorted(all_products, key=lambda p: p.created_at, reverse=True)[:5]

    return {
        "vendor_name": current_vendor.vendor_name,
        "onboarding_complete": current_vendor.onboarding_complete,
        "onboarding_step": current_vendor.onboarding_step,
        "total_published_products": len(products),
        "total_products": len(all_products),
        "total_reviews": len(reviews),
        "average_rating": current_vendor.average_rating,
        "total_catalog_value": total_value,
        "avg_eco_score": round(avg_eco_score, 1),
        "demand_distribution": demand_distribution,
        "recent_products": [
            {
                "product_id": p.product_id,
                "product_name": p.product_name,
                "category": p.category,
                "price_inr": p.price_inr,
                "demand_level": p.demand_level,
                "eco_friendly": p.eco_friendly,
            }
            for p in recent_products
        ],
    }


@router.get("/products")
async def get_my_products(current_vendor: Vendor = Depends(get_current_vendor)):
    """Get all products for current vendor."""
    products = await Product.find(
        Product.vendor_id == current_vendor.vendor_id
    ).to_list()
    return {
        "products": [
            {
                "product_id": p.product_id,
                "product_name": p.product_name,
                "category": p.category,
                "material": p.material,
                "price_inr": p.price_inr,
                "predicted_price_min": p.predicted_price_min,
                "predicted_price_max": p.predicted_price_max,
                "demand_level": p.demand_level,
                "eco_friendly": p.eco_friendly,
                "eco_score": p.eco_score,
                "is_published": p.is_published,
                "image_url": p.image_url,
                "created_at": p.created_at,
            }
            for p in products
        ]
    }
