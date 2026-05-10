from groq import AsyncGroq
from app.config import settings
from app.models.onboarding import OnboardingSession
import logging
import json

logger = logging.getLogger(__name__)
client = AsyncGroq(api_key=settings.GROQ_API_KEY)

# ── Category → subcategory options ──────────────────────────────────────────
# Empty list means NO subcategory question is asked for that category.
CATEGORY_SUBCATEGORIES: dict[str, list[str]] = {
    "Bags":          ["Tote Bag", "Clutch", "Shoulder Bag", "Potli Bag", "Backpack", "Handbag", "Wallet"],
    "Jewelry":       ["Necklace", "Earrings", "Bangles", "Ring", "Anklet", "Bracelet", "Hair Accessories"],
    "Pottery":       [],   # No subcategory – pottery types are described by material/finish
    "Crochet":       ["Bag", "Clothing", "Home Decor", "Accessories", "Toys"],
    "Textiles":      ["Saree", "Dupatta", "Table Runner", "Bedspread", "Fabric", "Shawl"],
    "Wooden Crafts": ["Furniture", "Toys", "Kitchen Ware", "Decorative Item", "Figurine"],
    "Home Decor":    ["Wall Art", "Candle Holder", "Photo Frame", "Vase", "Lamp", "Coaster"],
    "Bamboo Crafts": ["Basket", "Furniture", "Lamp", "Mat", "Utensil"],
    "Paintings":     ["Canvas", "Madhubani", "Warli", "Tanjore", "Miniature", "Fabric Painting"],
    "Artisan Toys":  ["Wooden Toy", "Cloth Doll", "Clay Toy", "Bamboo Toy"],
}

ALL_CATEGORIES = list(CATEGORY_SUBCATEGORIES.keys())

# ── Base question templates ──────────────────────────────────────────────────
# {category} and {subcategory} are filled dynamically from session.completed_fields
BASE_QUESTIONS: dict[str, str] = {
    "product_name":            "What would you like to name this product? Give it a short, catchy title.",
    "category":                f"What type of handmade product is this? Choose one: {', '.join(ALL_CATEGORIES)}.",
    "subcategory":             "What specific type of {category} is it? (e.g., {subcategory_examples})",
    "material":                "What is the primary material used to make this {category}? (e.g., {material_examples})",
    "eco_friendly":            "Is this {category} made from natural, eco-friendly, or sustainable materials? (Yes / No)",
    "handmade":                "Is it entirely handmade, or does it use any machine assistance? (Fully handmade / Partly machine-made)",
    "target_buyer":            "Who is your ideal customer for this {category}? (e.g., women, gift buyers, home decor lovers, tourists, international buyers)",
    "price_inr":               "How much do you usually sell this for in Indian Rupees? (An approximate price is fine)",
    "making_time_hours":       "How many hours does it take you to make one piece?",
    "customization_available": "Can customers request customizations like colors, sizes, or designs? (Yes / No)",
    "platform_preference":     "Which platforms would you like to sell on? Choose any: Etsy, Instagram, WhatsApp, Amazon, Local market.",
}

# ── Per-category material examples ──────────────────────────────────────────
MATERIAL_EXAMPLES: dict[str, str] = {
    "Bags":          "Jute, Cotton, Leather, Khadi, Canvas",
    "Jewelry":       "Silver, Brass, Terracotta, Beads, Thread, Lac",
    "Pottery":       "Clay, Terracotta, Stoneware, Porcelain",
    "Crochet":       "Cotton yarn, Wool, Acrylic yarn",
    "Textiles":      "Cotton, Silk, Linen, Wool, Khadi",
    "Wooden Crafts": "Teak, Sheesham, Bamboo, Mango wood, Pine",
    "Home Decor":    "Brass, Clay, Jute, Wood, Glass, Ceramic",
    "Bamboo Crafts": "Bamboo",
    "Paintings":     "Canvas, Fabric, Paper, Wood panel",
    "Artisan Toys":  "Wood, Cloth, Clay, Bamboo",
}

# ── Per-category subcategory examples (used in template) ────────────────────
SUBCATEGORY_EXAMPLES: dict[str, str] = {
    "Bags":          "Tote Bag, Clutch, Potli Bag",
    "Jewelry":       "Necklace, Earrings, Bangles",
    "Crochet":       "Bag, Home Decor, Clothing accessory",
    "Textiles":      "Saree, Dupatta, Table Runner",
    "Wooden Crafts": "Toy, Kitchen Ware, Decorative Item",
    "Home Decor":    "Wall Art, Candle Holder, Vase",
    "Bamboo Crafts": "Basket, Mat, Lamp",
    "Paintings":     "Madhubani, Warli, Tanjore",
    "Artisan Toys":  "Wooden Toy, Cloth Doll, Clay Toy",
}

# ── Fields always collected ──────────────────────────────────────────────────
BASE_FIELDS_ORDER = [
    "product_name",
    "category",
    "subcategory",       # conditionally skipped — see _should_ask_subcategory()
    "material",
    "eco_friendly",
    "handmade",
    "target_buyer",
    "price_inr",
    "making_time_hours",
    "customization_available",
    "platform_preference",
]


def _should_ask_subcategory(completed_fields: dict) -> bool:
    """Return True only if the detected category has meaningful subcategories."""
    category = completed_fields.get("category", "")
    subcats = CATEGORY_SUBCATEGORIES.get(category, [])
    return len(subcats) > 0


def _build_question(field: str, completed_fields: dict) -> str:
    """Build a context-aware question string for the given field."""
    category = completed_fields.get("category", "product")
    template = BASE_QUESTIONS[field]

    # Build a single kwargs dict: start with completed_fields, then override
    # with our computed helpers so there are no duplicate keys for str.format()
    kwargs: dict = {k: str(v) for k, v in completed_fields.items()}
    kwargs["category"] = category
    kwargs["subcategory_examples"] = SUBCATEGORY_EXAMPLES.get(category, "specific type")
    kwargs["material_examples"] = MATERIAL_EXAMPLES.get(category, "natural materials")

    return template.format(**kwargs)



class OnboardingEngine:

    def _effective_fields(self, completed_fields: dict) -> list[str]:
        """Return the ordered list of fields that should actually be asked."""
        fields = []
        for f in BASE_FIELDS_ORDER:
            if f == "subcategory":
                # Only include if category has subcategories AND category is known
                if "category" in completed_fields and _should_ask_subcategory(completed_fields):
                    fields.append(f)
                # If category not yet known, defer: don't add subcategory yet
            else:
                fields.append(f)
        return fields

    async def get_next_question(self, session: OnboardingSession) -> dict:
        """Get the next unanswered question."""
        effective = self._effective_fields(session.completed_fields)
        total = len(effective)

        for i, field in enumerate(effective):
            if field not in session.completed_fields:
                question = _build_question(field, session.completed_fields)
                return {
                    "field": field,
                    "question": question,
                    "step": i + 1,
                    "total_steps": total,
                    "is_complete": False,
                }

        # All fields completed
        session.is_complete = True
        await session.save()
        return {
            "field": None,
            "question": None,
            "step": total,
            "total_steps": total,
            "is_complete": True,
        }

    async def process_answer(self, session: OnboardingSession, answer: str) -> dict:
        """Process user's answer and determine the field value."""
        effective = self._effective_fields(session.completed_fields)

        current_field = None
        for field in effective:
            if field not in session.completed_fields:
                current_field = field
                break

        if not current_field:
            session.is_complete = True
            return {"is_complete": True, "next_question": None, "completed_fields": session.completed_fields}

        # Parse answer using Groq
        parsed_value = await self._parse_answer(current_field, answer, session.completed_fields)

        session.completed_fields[current_field] = parsed_value
        if current_field in session.pending_fields:
            session.pending_fields.remove(current_field)
        session.current_step += 1

        # Log conversation
        session.conversation_history.append({
            "field": current_field,
            "question": _build_question(current_field, session.completed_fields),
            "answer": answer,
            "parsed": str(parsed_value),
        })

        # Re-compute effective fields now that category may have been filled
        next_q = await self.get_next_question(session)

        return {
            "field_saved": current_field,
            "value_saved": parsed_value,
            "next_question": next_q,
            "completed_fields": session.completed_fields,
            "is_complete": session.is_complete,
        }

    async def process_text_input(self, session: OnboardingSession, text: str) -> dict:
        """Extract multiple fields from a free-form product description."""
        prompt = f"""
Extract artisan product information from this description. Respond in JSON only.

Description: "{text}"

Extract as many of these fields as possible:
- category (one of: {', '.join(ALL_CATEGORIES)})
- subcategory
- product_name (short catchy name for the product)
- material (primary material)
- eco_friendly (true/false)
- handmade (true/false)
- target_buyer
- price_inr (number or null)

JSON format:
{{
  "product_name": null or string,
  "category": null or string,
  "subcategory": null or string,
  "material": null or string,
  "eco_friendly": null or boolean,
  "handmade": null or boolean,
  "target_buyer": null or string,
  "price_inr": null or number
}}
"""
        try:
            response = await client.chat.completions.create(
                model="llama-3.1-8b-instant",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.3,
                max_tokens=300,
            )
            text_resp = response.choices[0].message.content.strip()
            if text_resp.startswith("```"):
                text_resp = text_resp.split("```")[1]
                if text_resp.startswith("json"):
                    text_resp = text_resp[4:]
            extracted = json.loads(text_resp)
            for field, value in extracted.items():
                if value is not None and field not in session.completed_fields:
                    session.completed_fields[field] = value
                    if field in session.pending_fields:
                        session.pending_fields.remove(field)
        except Exception as e:
            logger.error(f"Text parsing error: {e}")

        next_q = await self.get_next_question(session)
        return {
            "extracted": session.completed_fields,
            "next_question": next_q,
            "is_complete": session.is_complete,
        }

    async def _parse_answer(self, field: str, answer: str, context: dict) -> any:
        """Use Groq to parse and normalise user answer for a given field."""
        category_hint = ""
        if field == "category":
            category_hint = f"Valid categories: {', '.join(ALL_CATEGORIES)}. Return the closest match exactly."
        elif field == "subcategory":
            cat = context.get("category", "")
            opts = CATEGORY_SUBCATEGORIES.get(cat, [])
            if opts:
                category_hint = f"Valid subcategories for {cat}: {', '.join(opts)}. Return the closest match."

        prompt = f"""
Parse this user answer for the field "{field}" in an artisan product onboarding form.
Context so far: {json.dumps(context)}
User answer: "{answer}"
{category_hint}

Return ONLY the extracted value as a raw JSON value (not wrapped in an object).
Rules:
- Boolean fields (eco_friendly, handmade, customization_available): return true or false
- Numeric fields (price_inr, making_time_hours): return a number
- platform_preference: return a JSON array of strings
- All other fields: return a plain string

Examples of valid responses:
  true
  850
  "Terracotta Vase"
  ["Etsy", "Instagram"]
"""
        try:
            response = await client.chat.completions.create(
                model="llama-3.1-8b-instant",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.1,
                max_tokens=100,
            )
            raw = response.choices[0].message.content.strip()
            if raw.startswith("```"):
                raw = raw.split("```")[1].strip()
            return json.loads(raw)
        except Exception as e:
            logger.warning(f"Groq parse failed for '{field}', using local coercion: {e}")
            # Local fallback: coerce the raw string to the expected Python type
            return _coerce_value(field, answer)


def _coerce_value(field: str, raw: str) -> any:
    """Coerce a raw string answer to the correct Python type for a given field."""
    BOOL_FIELDS = {"eco_friendly", "handmade", "customization_available"}
    FLOAT_FIELDS = {"price_inr", "making_time_hours"}
    LIST_FIELDS  = {"platform_preference"}

    if field in BOOL_FIELDS:
        lower = raw.lower().strip()
        # Treat "fully handmade", "yes", "true", "1" etc. as True
        return lower not in {"no", "false", "0", "partly", "machine", "partly machine-made"}

    if field in FLOAT_FIELDS:
        # Extract first number found in the string
        import re
        nums = re.findall(r"[\d.]+", raw)
        return float(nums[0]) if nums else None

    if field in LIST_FIELDS:
        # Split on commas / spaces and return as list of stripped strings
        import re
        parts = [p.strip() for p in re.split(r"[,/]+", raw) if p.strip()]
        return parts if parts else [raw.strip()]

    # Default: return the raw string as-is
    return raw.strip()
