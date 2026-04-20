import aiohttp
from core.config import settings

STEAM_API_BASE = "https://api.steampowered.com"


async def get_steam_user_info(steam_id: str) -> dict:
    url = f"{STEAM_API_BASE}/ISteamUser/GetPlayerSummaries/v2/"
    async with aiohttp.ClientSession() as session:
        async with session.get(url, params={"key": settings.STEAM_API_KEY, "steamids": steam_id}) as resp:
            data = await resp.json()
            players = data.get("response", {}).get("players", [])
            return players[0] if players else {}


async def get_steam_games(steam_id: str) -> list[dict]:
    url = f"{STEAM_API_BASE}/IPlayerService/GetOwnedGames/v1/"
    async with aiohttp.ClientSession() as session:
        async with session.get(
            url,
            params={
                "key": settings.STEAM_API_KEY,
                "steamid": steam_id,
                "include_appinfo": 1,
                "include_played_free_games": 1,
            },
        ) as resp:
            data = await resp.json()
            print("Steam API response:", data)
            return data.get("response", {}).get("games", [])


async def get_steam_achievements(steam_id: str, app_id: int) -> dict:
    url = f"{STEAM_API_BASE}/ISteamUserStats/GetPlayerAchievements/v1/"
    async with aiohttp.ClientSession() as session:
        async with session.get(
            url,
            params={"key": settings.STEAM_API_KEY, "steamid": steam_id, "appid": app_id},
        ) as resp:
            data = await resp.json()
            return data.get("playerstats", {})
