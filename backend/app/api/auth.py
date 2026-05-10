from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer
from pydantic import BaseModel, EmailStr
from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
import bcrypt

from app.config import settings
from app.models.vendor import Vendor

router = APIRouter()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


# ---------- Schemas ----------
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    vendor_name: str
    language: str = "English"


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    vendor_id: str
    vendor_name: str
    onboarding_complete: bool


class VendorPublic(BaseModel):
    vendor_id: str
    email: str
    vendor_name: str
    location: Optional[str]
    language: str
    artisan_category: Optional[str]
    years_experience: Optional[int]
    onboarding_complete: bool
    onboarding_step: int
    created_at: datetime


# ---------- Helpers ----------
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


async def get_current_vendor(token: str = Depends(oauth2_scheme)) -> Vendor:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        vendor_id: str = payload.get("sub")
        if vendor_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    vendor = await Vendor.find_one(Vendor.vendor_id == vendor_id)
    if vendor is None:
        raise credentials_exception
    return vendor


# ---------- Routes ----------
@router.post("/register", response_model=LoginResponse, status_code=201)
async def register(req: RegisterRequest):
    existing = await Vendor.find_one(Vendor.email == req.email)
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    vendor = Vendor(
        email=req.email,
        hashed_password=hash_password(req.password),
        vendor_name=req.vendor_name,
        language=req.language,
    )
    await vendor.insert()

    token = create_access_token({"sub": vendor.vendor_id})
    return LoginResponse(
        access_token=token,
        vendor_id=vendor.vendor_id,
        vendor_name=vendor.vendor_name,
        onboarding_complete=vendor.onboarding_complete,
    )


@router.post("/login", response_model=LoginResponse)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    vendor = await Vendor.find_one(Vendor.email == form_data.username)
    if not vendor or not verify_password(form_data.password, vendor.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = create_access_token({"sub": vendor.vendor_id})
    return LoginResponse(
        access_token=token,
        vendor_id=vendor.vendor_id,
        vendor_name=vendor.vendor_name,
        onboarding_complete=vendor.onboarding_complete,
    )


@router.get("/me", response_model=VendorPublic)
async def get_me(current_vendor: Vendor = Depends(get_current_vendor)):
    return VendorPublic(
        vendor_id=current_vendor.vendor_id,
        email=current_vendor.email,
        vendor_name=current_vendor.vendor_name,
        location=current_vendor.location,
        language=current_vendor.language,
        artisan_category=current_vendor.artisan_category,
        years_experience=current_vendor.years_experience,
        onboarding_complete=current_vendor.onboarding_complete,
        onboarding_step=current_vendor.onboarding_step,
        created_at=current_vendor.created_at,
    )
