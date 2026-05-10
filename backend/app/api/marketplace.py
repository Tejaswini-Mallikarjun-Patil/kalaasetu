from fastapi import APIRouter, Query, HTTPException
from typing import Optional, List
from pydantic import BaseModel

from app.models.product import Product
from app.models.vendor import Vendor

router = APIRouter()


class ProductCard(BaseModel):
    product_id: str
    vendor_id: str
    vendor_name: str
    product_name: str
    category: Optional[str]
    material: Optional[str]
    eco_friendly: bool
    handmade: bool
    price_inr: Optional[float]
    demand_level: Optional[str]
    eco_score: Optional[float]
    tags: List[str]
    image_url: Optional[str]
    rating: float


@router.get("/products")
async def list_products(
    category: Optional[str] = Query(None),
    material: Optional[str] = Query(None),
    eco_friendly: Optional[bool] = Query(None),
    min_price: Optional[float] = Query(None),
    max_price: Optional[float] = Query(None),
    search: Optional[str] = Query(None),
    sort_by: str = Query("rating"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, le=100),
):
    """Browse marketplace products with filters."""
    query = {"is_published": True}

    if category:
        query["category"] = category
    if material:
        query["material"] = material
    if eco_friendly is not None:
        query["eco_friendly"] = eco_friendly
    if min_price:
        query["price_inr"] = {"$gte": min_price}
    if max_price:
        existing = query.get("price_inr", {})
        existing["$lte"] = max_price
        query["price_inr"] = existing

    products = await Product.find(query).skip((page - 1) * limit).limit(limit).to_list()

    result = []
    for p in products:
        vendor = await Vendor.find_one(Vendor.vendor_id == p.vendor_id)
        result.append({
            "product_id": p.product_id,
            "vendor_id": p.vendor_id,
            "vendor_name": vendor.vendor_name if vendor else "Unknown",
            "product_name": p.product_name,
            "category": p.category,
            "material": p.material,
            "eco_friendly": p.eco_friendly,
            "handmade": p.handmade,
            "price_inr": p.price_inr,
            "demand_level": p.demand_level,
            "eco_score": p.eco_score,
            "tags": p.tags,
            "image_url": p.image_url,
            "rating": p.rating,
        })

    return {"products": result, "page": page, "limit": limit}


@router.get("/categories")
async def get_categories():
    """Get all available product categories."""
    return {
        "categories": [
            "Bags", "Jewelry", "Pottery", "Crochet", "Textiles",
            "Wooden Crafts", "Home Decor", "Bamboo Crafts",
            "Paintings", "Artisan Toys",
        ]
    }


@router.get("/vendors")
async def list_vendors(
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(12, le=50),
):
    """Browse vendor profiles."""
    query = {"is_active": True, "onboarding_complete": True}
    if category:
        query["artisan_category"] = category

    vendors = await Vendor.find(query).skip((page - 1) * limit).limit(limit).to_list()
    return {
        "vendors": [
            {
                "vendor_id": v.vendor_id,
                "vendor_name": v.vendor_name,
                "artisan_category": v.artisan_category,
                "city": v.city,
                "state": v.state,
                "average_rating": v.average_rating,
                "products_sold": v.products_sold,
                "eco_specialization": v.eco_specialization,
                "avatar_url": v.avatar_url,
                "bio": v.bio,
            }
            for v in vendors
        ],
        "page": page,
        "limit": limit,
    }


@router.get("/vendors/{vendor_id}")
async def get_vendor_storefront(vendor_id: str):
    """Get public vendor storefront."""
    vendor = await Vendor.find_one(Vendor.vendor_id == vendor_id)
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")

    products = await Product.find(
        Product.vendor_id == vendor_id, Product.is_published == True
    ).to_list()

    return {
        "vendor": {
            "vendor_id": vendor.vendor_id,
            "vendor_name": vendor.vendor_name,
            "bio": vendor.bio,
            "artisan_category": vendor.artisan_category,
            "city": vendor.city,
            "state": vendor.state,
            "years_experience": vendor.years_experience,
            "average_rating": vendor.average_rating,
            "products_sold": vendor.products_sold,
            "eco_specialization": vendor.eco_specialization,
            "preferred_platforms": vendor.preferred_platforms,
            "avatar_url": vendor.avatar_url,
        },
        "products": [
            {
                "product_id": p.product_id,
                "product_name": p.product_name,
                "category": p.category,
                "price_inr": p.price_inr,
                "image_url": p.image_url,
                "eco_friendly": p.eco_friendly,
                "rating": p.rating,
            }
            for p in products
        ],
    }
