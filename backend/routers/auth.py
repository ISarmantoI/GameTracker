from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from core.database import get_db
from models.models import User
from services.auth import hash_password, verify_password, create_access_token, get_current_user
from services.steam import get_steam_user_info
from schemas.schemas import RegisterRequest, LoginRequest, TokenOut, UserOut
import aiohttp
import re

router = APIRouter(prefix="/auth", tags=["auth"])

STEAM_OPENID_URL = "https://steamcommunity.com/openid/login"
RETURN_URL = "http://localhost:8000/auth/steam/callback"
REALM = "http://localhost:8000"
FRONTEND_URL = "http://localhost:5173"


@router.post("/register", response_model=TokenOut)
async def register(data: RegisterRequest, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(select(User).where(User.email == data.email))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email уже используется")

    existing_username = await db.execute(select(User).where(User.username == data.username))
    if existing_username.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Имя пользователя уже занято")

    user = User(
        username=data.username,
        email=data.email,
        password_hash=hash_password(data.password),
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return TokenOut(access_token=create_access_token(user.id))


@router.post("/login", response_model=TokenOut)
async def login(data: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == data.email))
    user = result.scalar_one_or_none()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Неверный email или пароль")
    return TokenOut(access_token=create_access_token(user.id))


@router.get("/me", response_model=UserOut)
async def me(current_user: User = Depends(get_current_user)):
    return current_user


@router.get("/steam")
async def steam_login(token: str, db: AsyncSession = Depends(get_db)):
    from jose import jwt, JWTError
    from core.config import settings
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id = int(payload.get("sub"))
    except (JWTError, TypeError):
        raise HTTPException(status_code=401, detail="Invalid token")

    return_url = f"{RETURN_URL}?state={user_id}"
    params = {
        "openid.ns": "http://specs.openid.net/auth/2.0",
        "openid.mode": "checkid_setup",
        "openid.return_to": return_url,
        "openid.realm": REALM,
        "openid.identity": "http://specs.openid.net/auth/2.0/identifier_select",
        "openid.claimed_id": "http://specs.openid.net/auth/2.0/identifier_select",
    }
    query = "&".join(f"{k}={v}" for k, v in params.items())
    return RedirectResponse(f"{STEAM_OPENID_URL}?{query}")


@router.get("/steam/callback")
async def steam_callback(request: Request, db: AsyncSession = Depends(get_db)):
    params = dict(request.query_params)
    print(f"[steam callback] params keys: {list(params.keys())}")
    print(f"[steam callback] state: {params.get('state')}")
    print(f"[steam callback] return_to: {params.get('openid.return_to')}")
    params["openid.mode"] = "check_authentication"

    async with aiohttp.ClientSession() as session:
        async with session.post(STEAM_OPENID_URL, data=params) as resp:
            text = await resp.text()
            if "is_valid:true" not in text:
                return RedirectResponse(f"{FRONTEND_URL}/?error=steam_auth_failed")

    claimed_id = params.get("openid.claimed_id", "")
    match = re.search(r"(\d{17})$", claimed_id)
    if not match:
        return RedirectResponse(f"{FRONTEND_URL}/?error=invalid_steam_id")

    steam_id = match.group(1)

    taken = await db.execute(select(User).where(User.steam_id == steam_id))
    if taken.scalar_one_or_none():
        return RedirectResponse(f"{FRONTEND_URL}/settings?error=steam_already_linked")

    steam_info = await get_steam_user_info(steam_id)

    # берём user_id из state параметра который передали при редиректе
    state = params.get("state")
    if not state:
        return RedirectResponse(f"{FRONTEND_URL}/settings?error=missing_state")

    result = await db.execute(select(User).where(User.id == int(state)))
    user = result.scalar_one_or_none()
    if not user:
        return RedirectResponse(f"{FRONTEND_URL}/settings?error=user_not_found")

    user.steam_id = steam_id
    user.avatar_url = steam_info.get("avatarfull")
    await db.commit()

    return RedirectResponse(f"{FRONTEND_URL}/settings?steam=linked")
