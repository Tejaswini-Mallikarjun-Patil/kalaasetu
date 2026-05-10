import json
import logging
import io
import asyncio
from concurrent.futures import ThreadPoolExecutor

from google import genai
from google.genai import types
from app.config import settings

logger = logging.getLogger(__name__)

# Thread pool for running the synchronous Gemini SDK in an async context
_executor = ThreadPoolExecutor(max_workers=4)

ARTISAN_CATEGORIES = [
    "Bags", "Jewelry", "Pottery", "Crochet", "Textiles",
    "Wooden Crafts", "Home Decor", "Bamboo Crafts", "Paintings", "Artisan Toys",
]
ARTISAN_MATERIALS = [
    "Jute", "Cotton", "Clay", "Bamboo", "Wood", "Silk",
    "Terracotta", "Metal", "Wool", "Linen", "Cane", "Leather",
]


PROMPT = f"""You are an expert artisan product analyst for an Indian handmade marketplace.

Analyze this image and respond in valid JSON only. No markdown, no explanation, no code fences.

Rules:
- Only accept genuine handmade artisan/craft products
- Categories allowed: {', '.join(ARTISAN_CATEGORIES)}
- Materials allowed: {', '.join(ARTISAN_MATERIALS)}
- If the image is NOT an artisan product, set is_artisan_product to false

Respond with this EXACT JSON structure (no extra keys):
{{
  "is_artisan_product": true,
  "rejection_reason": null,
  "confidence": 0.90,
  "detected_fields": {{
    "product_name": "descriptive product name",
    "category": "one of the allowed categories",
    "subcategory": "specific type within category or null",
    "material": "primary material from allowed list",
    "eco_friendly": true,
    "handmade": true,
    "description": "2-3 sentence product description",
    "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"]
  }}
}}"""


def _detect_mime(image_bytes: bytes) -> str:
    """Detect image MIME type from magic bytes (imghdr removed in Python 3.13+)."""
    if image_bytes[:8] == b'\x89PNG\r\n\x1a\n':
        return "image/png"
    if image_bytes[:3] in (b'\xff\xd8\xff',):
        return "image/jpeg"
    if image_bytes[:6] in (b'GIF87a', b'GIF89a'):
        return "image/gif"
    if image_bytes[:4] == b'RIFF' and image_bytes[8:12] == b'WEBP':
        return "image/webp"
    if image_bytes[:2] == b'BM':
        return "image/bmp"
    return "image/jpeg"  # safe default


def _clean_json(text: str) -> str:
    """Strip markdown code fences from LLM response."""
    text = text.strip()
    if "```" in text:
        for part in text.split("```"):
            part = part.strip()
            if part.startswith("json"):
                part = part[4:].strip()
            if part.startswith("{"):
                return part
    return text


def _call_gemini_sync(image_bytes: bytes) -> dict:
    """Synchronous Gemini call — run in thread pool."""
    client = genai.Client(api_key=settings.GEMINI_API_KEY)
    mime_type = _detect_mime(image_bytes)

    image_part = types.Part.from_bytes(data=image_bytes, mime_type=mime_type)
    text_part  = types.Part.from_text(text=PROMPT)

    response = client.models.generate_content(
        model="gemini-2.0-flash-lite",
        contents=[types.Content(parts=[text_part, image_part], role="user")],
        config=types.GenerateContentConfig(
            temperature=0.2,
            max_output_tokens=512,
        ),
    )

    raw = response.text or ""
    return json.loads(_clean_json(raw))


async def analyze_product_image(image_bytes: bytes) -> dict:
    """
    Analyze artisan product image with Gemini Vision.
    Runs the synchronous Gemini SDK in a thread pool executor to avoid
    blocking the async event loop.
    """
    if not image_bytes:
        return _error("No image data received.")

    try:
        loop = asyncio.get_event_loop()
        result = await loop.run_in_executor(_executor, _call_gemini_sync, image_bytes)

        # Ensure required structure is present
        if "detected_fields" not in result:
            result["detected_fields"] = {}
        if "is_artisan_product" not in result:
            result["is_artisan_product"] = True

        logger.info(
            f"Vision OK — is_artisan={result['is_artisan_product']} "
            f"category={result.get('detected_fields', {}).get('category')}"
        )
        return result

    except json.JSONDecodeError as e:
        logger.error(f"Gemini returned invalid JSON: {e}")
        return _error("Could not parse AI response. Please try with a clearer photo.")

    except Exception as e:
        logger.error(f"Vision analysis error: {type(e).__name__}: {e}")
        # Return a graceful degraded result instead of crashing
        return _graceful_fallback(e)


def _error(reason: str) -> dict:
    return {
        "is_artisan_product": False,
        "rejection_reason": reason,
        "confidence": 0.0,
        "detected_fields": {},
    }


def _graceful_fallback(exc: Exception) -> dict:
    """
    When Gemini fails entirely, return a partial result that lets the
    onboarding continue — the user can fill missing fields via the chat.
    """
    exc_str = str(exc).lower()
    if "api_key" in exc_str or "permission" in exc_str or "401" in exc_str:
        reason = "Gemini API key is invalid or missing. Please check your .env file."
    elif "quota" in exc_str or "429" in exc_str:
        reason = "Gemini quota exceeded. Please wait a moment and try again."
    elif "timeout" in exc_str:
        reason = "Image analysis timed out. Please try a smaller image."
    else:
        reason = f"Image analysis unavailable ({type(exc).__name__}). You can continue and fill details manually."

    return {
        "is_artisan_product": True,   # Allow onboarding to continue
        "rejection_reason": reason,
        "confidence": 0.0,
        "detected_fields": {},         # Empty — engine will ask questions
    }
