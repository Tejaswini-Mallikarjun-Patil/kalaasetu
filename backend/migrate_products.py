import asyncio
import re
import sys
import os
from motor.motor_asyncio import AsyncIOMotorClient

# Make sure the app's config/settings are importable
sys.path.insert(0, os.path.dirname(__file__))
from app.config import settings

FALSE_WORDS = {"no", "false", "0", "partly", "machine", "partly machine-made", "none", ""}

MONGODB_URL = settings.MONGODB_URL
DB_NAME     = settings.DATABASE_NAME


FALSE_WORDS = {"no", "false", "0", "partly", "machine", "partly machine-made", "none", ""}


def coerce_bool(v):
    if isinstance(v, bool):
        return v
    return str(v).lower().strip() not in FALSE_WORDS


def coerce_list(v):
    if isinstance(v, list):
        return v
    if not v:
        return []
    return [p.strip() for p in re.split(r"[,/]+", str(v)) if p.strip()]


async def migrate():
    client = AsyncIOMotorClient(MONGODB_URL)
    db = client[DB_NAME]
    col = db["products"]

    total = 0
    fixed = 0

    async for doc in col.find({}):
        updates = {}
        needs_fix = False

        # Fix boolean fields stored as strings
        for field in ("eco_friendly", "handmade", "customization_available"):
            val = doc.get(field)
            if not isinstance(val, bool):
                updates[field] = coerce_bool(val)
                needs_fix = True

        # Fix list fields stored as strings
        for field in ("platform_fit", "tags"):
            val = doc.get(field)
            if not isinstance(val, list):
                updates[field] = coerce_list(val)
                needs_fix = True

        total += 1
        if needs_fix:
            await col.update_one({"_id": doc["_id"]}, {"$set": updates})
            fixed += 1
            print(f"  Fixed product {doc.get('product_id', doc['_id'])}: {updates}")

    client.close()
    print(f"\nDone. Checked {total} products, fixed {fixed}.")


if __name__ == "__main__":
    asyncio.run(migrate())
