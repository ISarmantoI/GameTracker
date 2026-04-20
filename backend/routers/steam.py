from fastapi import APIRouter, Depends
from models.models import User
from services.auth import get_current_user
from services.steam import get_steam_games, get_steam_achievements
import aiohttp
from core.config import settings

router = APIRouter(prefix="/steam", tags=["steam"])


@router.get("/games")
async def get_games(current_user: User = Depends(get_current_user)):
    games = await get_steam_games(current_user.steam_id)
    return sorted(games, key=lambda g: g.get("playtime_forever", 0), reverse=True)


@router.get("/games/{app_id}/achievements")
async def get_achievements(app_id: int, current_user: User = Depends(get_current_user)):
    return await get_steam_achievements(current_user.steam_id, app_id)


@router.get("/debug")
async def debug_steam(current_user: User = Depends(get_current_user)):
    """Проверяем сырой ответ Steam API"""
    url = "https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/"
    async with aiohttp.ClientSession() as session:
        async with session.get(url, params={
            "key": settings.STEAM_API_KEY,
            "steamid": current_user.steam_id,
            "include_appinfo": 1,
            "include_played_free_games": 1,
        }) as resp:
            data = await resp.json()
            games = data.get("response", {}).get("games", [])
            dota = [g for g in games if "dota" in g.get("name", "").lower() or g.get("appid") == 570]
            return {
                "total_games": len(games),
                "dota_found": dota,
                "steam_id": current_user.steam_id,
            }
