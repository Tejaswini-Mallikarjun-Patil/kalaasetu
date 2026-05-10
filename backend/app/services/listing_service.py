from groq import AsyncGroq
from app.config import settings
import json
import logging

logger = logging.getLogger(__name__)
client = AsyncGroq(api_key=settings.GROQ_API_KEY)


async def generate_listings(product_data: dict) -> dict:
    """Generate multi-platform marketplace listings using Groq LLM."""

    product_summary = f"""
Product: {product_data.get('product_name', 'Handmade Product')}
Category: {product_data.get('category', '')}
Material: {product_data.get('material', '')}
Eco-Friendly: {'Yes' if product_data.get('eco_friendly') else 'No'}
Price: ₹{product_data.get('price_inr', 0)}
Description: {product_data.get('description', '')}
Tags: {', '.join(product_data.get('tags', []))}
"""

    prompt = f"""
You are an expert marketplace copywriter specializing in Indian artisan handmade products.

Generate marketplace-ready listings for the following product.
Respond in valid JSON only. No markdown, no explanation outside JSON.

{product_summary}

JSON format:
{{
  "etsy_title": "SEO-optimized Etsy title (max 140 chars, include materials and handmade)",
  "etsy_description": "Full Etsy product description (300-400 words, storytelling, cultural context, care instructions)",
  "etsy_tags": ["tag1", "tag2", ... 13 tags total],
  "instagram_caption": "Engaging Instagram caption with emojis, call to action, and 10 hashtags",
  "whatsapp_message": "Conversational WhatsApp promotional message in friendly tone, include price",
  "kannada_caption": "Short 2-3 line Kannada social media caption (use Kannada script)"
}}

Make the listings feel premium, authentic, and artisan-focused. Highlight handmade quality and cultural heritage.
"""

    try:
        response = await client.chat.completions.create(
            model="llama3-8b-8192",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=1500,
        )

        text = response.choices[0].message.content.strip()
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]

        return json.loads(text)

    except json.JSONDecodeError:
        logger.error("Groq returned invalid JSON for listing generation")
        return _fallback_listing(product_data)
    except Exception as e:
        logger.error(f"Listing generation error: {e}")
        return _fallback_listing(product_data)


def _fallback_listing(p: dict) -> dict:
    name = p.get("product_name", "Handmade Artisan Product")
    material = p.get("material", "natural material")
    price = p.get("price_inr", 0)
    return {
        "etsy_title": f"Handmade {name} | {material.title()} | Indian Artisan Craft | Eco-Friendly Gift",
        "etsy_description": f"This beautiful {name} is lovingly handcrafted by skilled Indian artisans using traditional techniques passed down through generations. Made from {material}, each piece is unique and reflects the rich cultural heritage of Indian craftsmanship.",
        "etsy_tags": ["handmade", "artisan", "indian craft", material.lower(), "eco friendly", "unique gift", "handcrafted", "traditional", "sustainable", "boho decor", "india", "ethnic", "one of a kind"],
        "instagram_caption": f"✨ Handcrafted with love 🌿\n\nIntroducing our beautiful {name}, made from authentic {material}. Each piece tells a story of tradition and skill.\n\n💰 Price: ₹{price}\n\n#handmade #artisan #indiancraft #ecofriendly #supportlocal #handcrafted #sustainableliving #shoplocal #etsy #indiemaker",
        "whatsapp_message": f"🌸 *{name}* 🌸\nHandmade with love by Indian artisans!\nMaterial: {material.title()}\nPrice: ₹{price}\n\nEach piece is unique and eco-friendly. Order now! 🛒",
        "kannada_caption": f"✨ ಕೈಯಿಂದ ತಯಾರಿಸಿದ {name} 🌿\nನಿಸರ್ಗ ವಸ್ತುಗಳಿಂದ ತಯಾರಿಸಿದ ವಿಶೇಷ ಉತ್ಪನ್ನ\nಬೆಲೆ: ₹{price}",
    }


class ListingService:
    async def generate(self, product_data: dict) -> dict:
        return await generate_listings(product_data)
