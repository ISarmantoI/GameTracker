import aiohttp
from datetime import datetime
from urllib.parse import urlparse, parse_qs
from html import unescape

BANNER_TYPES = {
    "genshin": {"301": "character", "302": "weapon", "200": "standard", "400": "character2"},
    "hsr": {"11": "character", "12": "light_cone", "1": "standard", "2": "standard2"},
    "zzz": {"2001": "character", "3001": "w_engine", "1001": "standard"},
}


def build_endpoint(url: str, gacha_type: str, end_id: str) -> tuple[str, dict]:
    url = unescape(url)  # декодируем &amp; → &
    parsed = urlparse(url)
    params = {k: v[0] for k, v in parse_qs(parsed.query).items()}

    base = f"{parsed.scheme}://{parsed.netloc}{parsed.path}"

    # убираем gacha_type из оригинальной ссылки если есть
    params.pop("gacha_type", None)
    params.pop("page", None)
    params.pop("size", None)
    params.pop("end_id", None)
    params.pop("begin_id", None)

    params["gacha_type"] = gacha_type
    params["size"] = "20"
    params["end_id"] = end_id
    params["lang"] = "ru"

    print(f"[hoyo] request: {base} params={list(params.keys())} gacha_type={gacha_type}")

    return base, params


async def fetch_wish_history(game: str, url: str) -> list[dict]:
    if game not in BANNER_TYPES:
        raise ValueError(f"Unknown game: {game}")

    banner_types = BANNER_TYPES[game]
    all_records = []

    async with aiohttp.ClientSession() as session:
        for gacha_type, banner_name in banner_types.items():
            end_id = "0"
            wish_counter = 0

            while True:
                endpoint, params = build_endpoint(url, gacha_type, end_id)

                async with session.get(endpoint, params=params) as resp:
                    data = await resp.json(content_type=None)

                print(f"[hoyo] game={game} banner={banner_name} status={resp.status} retcode={data.get('retcode') if data else None}")

                if not data or data.get("retcode") != 0:
                    print(f"[hoyo] error: {data}")
                    break

                items = data.get("data", {}).get("list", [])
                if not items:
                    break

                for item in items:
                    wish_counter += 1
                    all_records.append({
                        "game": game,
                        "banner_type": banner_name,
                        "item_name": item["name"],
                        "item_type": item["item_type"],
                        "rarity": int(item["rank_type"]),
                        "wish_number": wish_counter,
                        "pulled_at": datetime.strptime(item["time"], "%Y-%m-%d %H:%M:%S"),
                    })

                end_id = items[-1]["id"]

    return all_records
