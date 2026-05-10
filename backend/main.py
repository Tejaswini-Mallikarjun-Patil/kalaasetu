from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from app.config import settings
from app.database import connect_db, disconnect_db
from app.api import auth, vendor, onboarding, vision, ml_inference, listing, marketplace, advisor

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    yield
    await disconnect_db()


app = FastAPI(
    title="KalaasetuAI API",
    description="AI-powered artisan commerce enablement platform",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(vendor.router, prefix="/api/vendor", tags=["Vendor"])
app.include_router(onboarding.router, prefix="/api/onboarding", tags=["Onboarding"])
app.include_router(vision.router, prefix="/api/vision", tags=["Vision AI"])
app.include_router(ml_inference.router, prefix="/api/ml", tags=["ML Inference"])
app.include_router(listing.router, prefix="/api/listing", tags=["Listing Generator"])
app.include_router(marketplace.router, prefix="/api/marketplace", tags=["Marketplace"])
app.include_router(advisor.router)


@app.get("/")
async def root():
    return {
        "message": "🪷 KalaasetuAI API is running",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health")
async def health():
    return {"status": "ok"}
