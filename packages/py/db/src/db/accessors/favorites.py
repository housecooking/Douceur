from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from db.models.favorite import Favorite
from db.models.recipe import Recipe


async def list_favorite_recipes(session: AsyncSession, user_id: str) -> list[Recipe]:
    statement = (
        select(Recipe)
        .join(Favorite, Favorite.recipe_id == Recipe.id)
        .where(Favorite.user_id == user_id, Recipe.is_published.is_(True))
        .order_by(Favorite.created_at.desc())
    )
    result = await session.execute(statement)
    return list(result.scalars().all())


async def add_favorite(session: AsyncSession, user_id: str, recipe: Recipe) -> None:
    statement = select(Favorite).where(
        Favorite.user_id == user_id, Favorite.recipe_id == recipe.id
    )
    result = await session.execute(statement)
    if result.scalar_one_or_none() is None:
        session.add(Favorite(user_id=user_id, recipe_id=recipe.id))
        await session.commit()


async def remove_favorite(session: AsyncSession, user_id: str, recipe_id: int) -> None:
    statement = select(Favorite).where(
        Favorite.user_id == user_id, Favorite.recipe_id == recipe_id
    )
    result = await session.execute(statement)
    favorite = result.scalar_one_or_none()
    if favorite is not None:
        await session.delete(favorite)
        await session.commit()
