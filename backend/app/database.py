from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.config import settings
import logging

logger = logging.getLogger(__name__)

client: AsyncIOMotorClient = None


async def connect_db():
    global client
    try:
        client = AsyncIOMotorClient(settings.MONGODB_URL)
        # Import all document models here
        from app.models.vendor import Vendor
        from app.models.product import Product
        from app.models.onboarding import OnboardingSession
        from app.models.review import Review

        await init_beanie(
            database=client[settings.DATABASE_NAME],
            document_models=[Vendor, Product, OnboardingSession, Review],
        )
        logger.info("✅ Connected to MongoDB Atlas")
    except Exception as e:
        logger.error(f"❌ MongoDB connection failed: {e}")
        raise


async def disconnect_db():
    global client
    if client:
        client.close()
        logger.info("MongoDB connection closed")
