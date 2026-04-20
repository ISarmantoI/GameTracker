from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from core.database import get_db
from models.models import User, WishRecord
from schemas.schemas import WishImportRequest, WishRecordOut
from services.auth import get_current_user
from services.hoyo import fetch_wish_history

router = APIRouter(prefix="/wishes", tags=["wishes"])


@router.post("/import")
async def import_wishes(
    data: WishImportRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    try:
        records = await fetch_wish_history(data.game, data.url)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    await db.execute(
        delete(WishRecord).where(WishRecord.user_id == current_user.id, WishRecord.game == data.game)
    )

    for r in records:
        db.add(WishRecord(**r, user_id=current_user.id))

    await db.commit()
    return {"imported": len(records)}


@router.get("/{game}", response_model=list[WishRecordOut])
async def get_wishes(
    game: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(WishRecord)
        .where(WishRecord.user_id == current_user.id, WishRecord.game == game)
        .order_by(WishRecord.pulled_at.desc())
    )
    return result.scalars().all()


@router.get("/{game}/stats")
async def get_wish_stats(
    game: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(WishRecord).where(WishRecord.user_id == current_user.id, WishRecord.game == game)
    )
    records = result.scalars().all()

    if not records:
        return {"total": 0, "five_stars": 0, "four_stars": 0, "pity": 0}

    five_stars = [r for r in records if r.rarity == 5]
    four_stars = [r for r in records if r.rarity == 4]

    last_five_star = next((i for i, r in enumerate(records) if r.rarity == 5), len(records))

    return {
        "total": len(records),
        "five_stars": len(five_stars),
        "four_stars": len(four_stars),
        "pity": last_five_star,
        "five_star_rate": round(len(five_stars) / len(records) * 100, 2),
    }
