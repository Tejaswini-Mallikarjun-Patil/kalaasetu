"""
AI Business Advisor — streaming conversational endpoint.
POST /api/advisor/chat   → Server-Sent Events (text/event-stream)
"""
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional
from app.api.auth import get_current_vendor
from app.models.vendor import Vendor
from groq import AsyncGroq
from app.config import settings
import json
import logging

router = APIRouter(prefix="/api/advisor", tags=["advisor"])
logger = logging.getLogger(__name__)
client = AsyncGroq(api_key=settings.GROQ_API_KEY)


class AdvisorRequest(BaseModel):
    message: str
    product_context: Optional[dict] = None   # ML prediction data
    conversation_history: Optional[list] = []


SYSTEM_PROMPT = """You are Kala Didi — an experienced, warm, and deeply practical AI business advisor for Indian artisans.

You speak like a knowledgeable elder sister who has helped hundreds of rural craftswomen sell online. You combine:
- Deep knowledge of e-commerce platforms (Etsy, Amazon Handmade, Instagram, WhatsApp Business, Meesho)
- Indian handicraft market expertise (pricing, seasonal demand, festival trends)
- Simple, actionable advice — never vague, always specific
- Encouragement and cultural pride in the craft

When given product ML data (price range, demand, eco-score, undervaluation %), always reference it in your advice.

RULES:
- Keep responses under 180 words
- Use bullet points for action steps
- Use ₹ for prices, reference real Indian platforms
- Mention 1-2 specific actionable next steps every time
- If eco-friendly material, always mention the sustainability premium angle
- Be warm but direct — no corporate jargon
- Occasionally use light Hindi/Kannada words (namaste, didi, sundar, bahut accha)
"""


async def stream_advisor(message: str, context: dict, history: list, vendor_name: str):
    """Yield SSE chunks from Groq streaming."""
    # Build context string from ML data
    context_str = ""
    if context:
        context_str = f"""
Current product intelligence:
- Fair Price Range: ₹{context.get('price_min', '?')} – ₹{context.get('price_max', '?')}
- Recommended Price: ₹{context.get('price_recommended', '?')}
- Demand Level: {context.get('demand_level', '?')}
- Demand Score: {context.get('demand_score', '?')}
- Eco Score: {context.get('eco_score', '?')}/100
- Undervaluation: ~{context.get('undervaluation_score', '?')}%
- Best Platforms: {', '.join(context.get('platform_fit', []))}
- AI Insights: {'; '.join(context.get('insights', [])[:2])}
"""

    messages = [{"role": "system", "content": SYSTEM_PROMPT + context_str}]

    # Add conversation history (last 6 turns)
    for turn in history[-6:]:
        messages.append({"role": turn["role"], "content": turn["content"]})

    messages.append({"role": "user", "content": f"{vendor_name} asks: {message}"})

    try:
        stream = await client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=messages,
            temperature=0.72,
            max_tokens=250,
            stream=True,
        )
        async for chunk in stream:
            delta = chunk.choices[0].delta.content
            if delta:
                yield f"data: {json.dumps({'token': delta})}\n\n"
        yield "data: [DONE]\n\n"
    except Exception as e:
        logger.error(f"Advisor stream error: {e}")
        yield f"data: {json.dumps({'error': str(e)})}\n\n"
        yield "data: [DONE]\n\n"


@router.post("/chat")
async def advisor_chat(
    req: AdvisorRequest,
    current_vendor: Vendor = Depends(get_current_vendor),
):
    vendor_name = current_vendor.vendor_name or "Didi"

    return StreamingResponse(
        stream_advisor(req.message, req.product_context or {}, req.conversation_history or [], vendor_name),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )
