"""
KalaasetuAI — Synthetic Dataset Generator
Generates: artisan_products.csv, vendor_profiles.csv, testimonials.csv, category_taxonomy.json
"""
import pandas as pd
import numpy as np
import json
import random
from datetime import datetime, timedelta
import os

OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "datasets")
os.makedirs(OUTPUT_DIR, exist_ok=True)

np.random.seed(42)
random.seed(42)

# ─── Category Taxonomy ───────────────────────────────────────────────
TAXONOMY = {
    "Bags": {
        "subcategories": ["Tote Bags", "Clutch Bags", "Shoulder Bags", "Jhola Bags", "Potli Bags"],
        "materials": ["Jute", "Cotton", "Leather", "Wool", "Bamboo"],
        "price_range": (250, 1800),
        "demand_base": 0.72,
        "eco_rate": 0.75,
    },
    "Jewelry": {
        "subcategories": ["Necklaces", "Earrings", "Bangles", "Anklets", "Rings"],
        "materials": ["Metal", "Terracotta", "Wool", "Cotton", "Wood"],
        "price_range": (150, 3500),
        "demand_base": 0.78,
        "eco_rate": 0.45,
    },
    "Pottery": {
        "subcategories": ["Vases", "Bowls", "Cups", "Planters", "Decorative Pots"],
        "materials": ["Clay", "Terracotta", "Stoneware"],
        "price_range": (200, 2000),
        "demand_base": 0.65,
        "eco_rate": 0.85,
    },
    "Crochet": {
        "subcategories": ["Table Runners", "Wall Hangings", "Baby Items", "Bags", "Doilies"],
        "materials": ["Cotton", "Wool", "Linen"],
        "price_range": (150, 1200),
        "demand_base": 0.68,
        "eco_rate": 0.70,
    },
    "Textiles": {
        "subcategories": ["Sarees", "Dupattas", "Stoles", "Bed Covers", "Table Cloths"],
        "materials": ["Silk", "Cotton", "Linen", "Wool"],
        "price_range": (400, 8000),
        "demand_base": 0.75,
        "eco_rate": 0.60,
    },
    "Wooden Crafts": {
        "subcategories": ["Toys", "Bowls", "Photo Frames", "Wall Art", "Kitchen Items"],
        "materials": ["Wood", "Bamboo"],
        "price_range": (300, 3000),
        "demand_base": 0.62,
        "eco_rate": 0.65,
    },
    "Home Decor": {
        "subcategories": ["Wall Hangings", "Candle Holders", "Trays", "Coasters", "Mirrors"],
        "materials": ["Wood", "Metal", "Cotton", "Jute", "Clay"],
        "price_range": (200, 2500),
        "demand_base": 0.70,
        "eco_rate": 0.55,
    },
    "Bamboo Crafts": {
        "subcategories": ["Baskets", "Lamps", "Trays", "Furniture", "Decorative Items"],
        "materials": ["Bamboo", "Cane"],
        "price_range": (150, 1500),
        "demand_base": 0.58,
        "eco_rate": 0.92,
    },
    "Paintings": {
        "subcategories": ["Madhubani", "Warli", "Kalamkari", "Pattachitra", "Oil Paintings"],
        "materials": ["Cotton", "Linen", "Wood"],
        "price_range": (500, 12000),
        "demand_base": 0.55,
        "eco_rate": 0.50,
    },
    "Artisan Toys": {
        "subcategories": ["Wooden Toys", "Cloth Dolls", "Clay Figurines", "Puzzle Sets", "Rattles"],
        "materials": ["Wood", "Cotton", "Clay", "Wool"],
        "price_range": (100, 800),
        "demand_base": 0.60,
        "eco_rate": 0.72,
    },
}

PLATFORMS = ["Etsy", "Instagram", "Amazon", "WhatsApp", "Local Market", "Meesho", "Flipkart"]
CITIES = ["Bangalore", "Jaipur", "Varanasi", "Kolkata", "Hyderabad", "Chennai", "Ahmedabad",
          "Lucknow", "Bhubaneswar", "Mysore", "Hubli", "Dharwad", "Kalaburagi", "Bellary",
          "Mangalore", "Tumkur", "Bagalkot", "Bidar", "Gadag", "Raichur"]
STATES = ["Karnataka", "Rajasthan", "Uttar Pradesh", "West Bengal", "Telangana",
          "Tamil Nadu", "Gujarat", "Maharashtra", "Odisha", "Madhya Pradesh"]

ADJECTIVES = ["beautiful", "handcrafted", "exquisite", "traditional", "authentic",
              "artisan", "premium", "eco-friendly", "unique", "lovingly made"]
DESCRIPTIONS = [
    "Made with love by skilled artisans using age-old techniques.",
    "Each piece reflects the rich cultural heritage of India.",
    "Sustainably crafted using natural materials sourced locally.",
    "A unique treasure supporting women artisan empowerment.",
    "Handmade with care, no two pieces are exactly alike.",
]

TARGET_BUYERS = ["women", "home decor lovers", "gift buyers", "international buyers",
                 "eco-conscious consumers", "fashion enthusiasts", "collectors", "parents"]

ARTISAN_NAMES = [
    "Savitri Devi", "Lakshmi Bai", "Meera Kumari", "Radha Devi", "Geeta Ben",
    "Sunita Sharma", "Rekha Nair", "Parvati Yadav", "Kamala Menon", "Saraswati Patil",
    "Manjula Reddy", "Shanta Bai", "Usha Devi", "Asha Kumari", "Priya Gowda",
    "Kavitha Nair", "Sangeetha Rao", "Vijaya Lakshmi", "Bhavana Devi", "Anitha Kumar",
]

ARTISAN_KEYWORDS_MAP = {
    "Bags": ["handwoven", "natural fiber", "eco tote", "jute bag", "sustainable"],
    "Jewelry": ["handmade jewelry", "artisan jewelry", "tribal", "ethnic", "boho"],
    "Pottery": ["hand-thrown", "kiln fired", "artisan pottery", "clay", "ceramic"],
    "Crochet": ["hand-crocheted", "wool craft", "knitted", "fiber art", "bohemian"],
    "Textiles": ["handloom", "hand-woven", "block print", "natural dye", "ethnic textile"],
    "Wooden Crafts": ["hand-carved", "wood art", "natural wood", "rustic", "eco wood"],
    "Home Decor": ["boho decor", "artisan home", "handmade decor", "ethnic art"],
    "Bamboo Crafts": ["bamboo art", "eco bamboo", "sustainable craft", "natural"],
    "Paintings": ["folk art", "traditional painting", "heritage art", "hand-painted"],
    "Artisan Toys": ["handmade toy", "traditional toy", "wooden toy", "natural toy"],
}


def generate_product_name(category, subcategory, material, eco_friendly):
    adj = random.choice(ADJECTIVES)
    eco = "Eco-Friendly " if eco_friendly else ""
    return f"{eco}{adj.title()} {material} {subcategory}"


def generate_artisan_products(n=10000):
    rows = []
    categories = list(TAXONOMY.keys())

    for i in range(n):
        cat = random.choices(categories, weights=[0.15, 0.18, 0.1, 0.08, 0.12, 0.08, 0.1, 0.06, 0.07, 0.06])[0]
        info = TAXONOMY[cat]
        subcat = random.choice(info["subcategories"])
        material = random.choice(info["materials"])
        eco = random.random() < info["eco_rate"]
        handmade = random.random() < 0.92
        platform = random.choice(PLATFORMS)
        target = random.choice(TARGET_BUYERS)

        price_low, price_high = info["price_range"]
        base_price = random.uniform(price_low, price_high)
        if eco:
            base_price *= random.uniform(1.1, 1.25)
        price_inr = round(base_price, -1)  # Round to nearest 10

        demand_score = info["demand_base"] + random.uniform(-0.15, 0.15)
        if eco:
            demand_score += 0.05
        demand_score = min(max(demand_score, 0.1), 0.99)
        demand_level = "High" if demand_score > 0.70 else ("Medium" if demand_score > 0.45 else "Low")

        review_count = random.randint(0, 500)
        rating = round(random.uniform(3.5, 5.0), 1) if review_count > 0 else 0.0
        making_hours = round(random.uniform(1, 24), 1)

        keywords = ARTISAN_KEYWORDS_MAP.get(cat, [])
        tags = random.sample(keywords + [material.lower(), cat.lower(), subcat.lower(), "handmade", "artisan"], k=5)

        rows.append({
            "product_id": f"PROD{i+1:05d}",
            "product_name": generate_product_name(cat, subcat, material, eco),
            "description": random.choice(DESCRIPTIONS),
            "category": cat,
            "subcategory": subcat,
            "material": material,
            "eco_friendly": eco,
            "handmade": handmade,
            "platform": platform,
            "tags": "|".join(tags),
            "price_inr": int(price_inr),
            "demand_level": demand_level,
            "demand_score": round(demand_score, 3),
            "review_count": review_count,
            "rating": rating,
            "artisan_keywords": "|".join(keywords[:3]),
            "estimated_making_hours": making_hours,
            "target_buyer": target,
            "eco_score": round(min((0.7 if eco else 0.3) * 100 + random.uniform(-5, 10), 100), 1),
        })

    df = pd.DataFrame(rows)
    path = os.path.join(OUTPUT_DIR, "artisan_products.csv")
    df.to_csv(path, index=False)
    print(f"[OK] Generated {len(df)} artisan products -> {path}")
    return df


def generate_vendors(n=2000):
    rows = []
    categories = list(TAXONOMY.keys())
    languages = ["Kannada", "Hindi", "Tamil", "Telugu", "English", "Marathi", "Bengali"]

    for i in range(n):
        cat = random.choice(categories)
        city = random.choice(CITIES)
        state = random.choice(STATES)
        name = random.choice(ARTISAN_NAMES)
        yrs = random.randint(1, 30)
        langs = random.sample(languages, k=random.randint(1, 3))

        rows.append({
            "vendor_id": f"VEN{i+1:04d}",
            "vendor_name": name,
            "artisan_type": cat,
            "city": city,
            "state": state,
            "years_experience": yrs,
            "languages": "|".join(langs),
            "products_sold": random.randint(5, 500),
            "average_rating": round(random.uniform(3.8, 5.0), 1),
            "eco_specialization": random.choice([cat, None, None]),
            "preferred_platform": random.choice(PLATFORMS),
            "onboarding_completion": random.randint(60, 100),
        })

    df = pd.DataFrame(rows)
    path = os.path.join(OUTPUT_DIR, "vendor_profiles.csv")
    df.to_csv(path, index=False)
    print(f"[OK] Generated {len(df)} vendor profiles -> {path}")
    return df


def generate_testimonials(n=1500):
    POSITIVE = [
        "Absolutely love this product! Beautifully handcrafted and exactly as described.",
        "The quality is amazing. You can tell it was made with love and skill.",
        "Perfect gift! Arrived quickly and the packaging was eco-friendly.",
        "Supporting local artisans through KalaasetuAI has been so rewarding.",
        "Exceptional craftsmanship. Will definitely order again!",
        "The colors are vibrant and the material feels premium.",
        "My order arrived perfectly. The seller communicated well throughout.",
        "Such unique pieces you can't find anywhere else. Truly handmade.",
    ]
    NEUTRAL = [
        "Good product, took a bit longer to arrive but worth the wait.",
        "Nice quality for the price. Slightly different shade than photos.",
        "Decent craftsmanship. Could use better packaging.",
        "Overall satisfied. The sizing could have been better described.",
    ]
    NEGATIVE = [
        "Product was okay but not exactly as shown in images.",
        "Took too long to ship. Quality was acceptable.",
    ]

    rows = []
    categories = list(TAXONOMY.keys())
    platforms = ["Etsy", "Instagram", "WhatsApp", "Amazon"]

    for i in range(n):
        sentiment_pick = random.choices(["Positive", "Neutral", "Negative"], weights=[0.80, 0.15, 0.05])[0]
        if sentiment_pick == "Positive":
            text = random.choice(POSITIVE)
            rating = random.uniform(4.2, 5.0)
        elif sentiment_pick == "Neutral":
            text = random.choice(NEUTRAL)
            rating = random.uniform(3.0, 4.2)
        else:
            text = random.choice(NEGATIVE)
            rating = random.uniform(1.5, 3.0)

        rows.append({
            "review_id": f"REV{i+1:05d}",
            "review_text": text,
            "rating": round(rating, 1),
            "product_category": random.choice(categories),
            "buyer_sentiment": sentiment_pick,
            "platform": random.choice(platforms),
        })

    df = pd.DataFrame(rows)
    path = os.path.join(OUTPUT_DIR, "testimonials.csv")
    df.to_csv(path, index=False)
    print(f"[OK] Generated {len(df)} testimonials -> {path}")
    return df


def generate_taxonomy():
    taxonomy = {}
    for category, info in TAXONOMY.items():
        taxonomy[category] = {
            "subcategories": {
                sub: {
                    "tags": [material.lower() for material in info["materials"]] +
                            ["handmade", "artisan", "eco-friendly", "indian craft", sub.lower()]
                }
                for sub in info["subcategories"]
            },
            "materials": info["materials"],
            "eco_rate": info["eco_rate"],
            "price_range": info["price_range"],
        }

    path = os.path.join(OUTPUT_DIR, "category_taxonomy.json")
    with open(path, "w") as f:
        json.dump(taxonomy, f, indent=2)
    print(f"[OK] Category taxonomy -> {path}")
    return taxonomy


def generate_image_queries():
    queries = [
        "Indian woman artisan weaving handloom saree cinematic",
        "handmade jute tote bag product photography warm lighting",
        "artisan clay pottery wheel India documentary style",
        "bamboo basket weaving artisan woman rural India",
        "traditional Indian handcrafted jewelry close-up terracotta",
        "crochet handmade decor flatlay natural textures",
        "eco-friendly artisan marketplace products wooden craft",
        "rural women artisan handmade products workshop India",
        "wooden craft artisan workshop India cinematic",
        "handcrafted textile block print photography warm tones",
        "Indian handmade pottery terracotta village artisan",
        "artisan woman making jewelry beads traditional India",
        "handwoven jute bag artisan hands close up",
        "Madhubani painting woman artist India folk art",
        "bamboo woven lamp artisan craft India eco",
        "handmade cotton saree weaving loom India village",
        "SHG self help group women craft products India",
        "artisan marketplace handcrafted products flatlay earthy",
        "Indian folk art painting artisan woman village",
        "wooden toy artisan carving India craftsman workshop",
    ]
    path = os.path.join(OUTPUT_DIR, "image_search_queries.txt")
    with open(path, "w") as f:
        f.write("\n".join(queries))
    print(f"[OK] Image search queries -> {path}")


if __name__ == "__main__":
    print("[KalaasetuAI] Generating Synthetic Datasets...\n")
    generate_artisan_products(10000)
    generate_vendors(2000)
    generate_testimonials(1500)
    generate_taxonomy()
    generate_image_queries()
    print("\n[DONE] All datasets generated successfully!")
