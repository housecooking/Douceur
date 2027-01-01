from datetime import UTC, datetime

from sqlalchemy import or_, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import delete, select

from db.models.favorite import Favorite
from db.models.recipe import Recipe
from db.models.shopping_item import ShoppingItem


async def list_recipes(
    session: AsyncSession,
    *,
    query: str | None = None,
    category: str | None = None,
    include_unpublished: bool = False,
) -> list[Recipe]:
    statement = select(Recipe)
    if not include_unpublished:
        statement = statement.where(Recipe.is_published.is_(True))
    if query:
        pattern = f"%{query}%"
        statement = statement.where(
            or_(
                Recipe.title.ilike(pattern),
                Recipe.description.ilike(pattern),
                Recipe.ingredients.astext().ilike(pattern),
            )
        )
    if category:
        statement = statement.where(Recipe.category == category)
    statement = statement.order_by(Recipe.title)
    result = await session.execute(statement)
    return list(result.scalars().all())


async def get_recipe(
    session: AsyncSession, recipe_id: int, *, include_unpublished: bool = False
) -> Recipe | None:
    statement = select(Recipe).where(Recipe.id == recipe_id)
    if not include_unpublished:
        statement = statement.where(Recipe.is_published.is_(True))
    result = await session.execute(statement)
    return result.scalar_one_or_none()


async def get_recipe_of_day(session: AsyncSession) -> Recipe | None:
    statement = (
        select(Recipe)
        .where(Recipe.is_published.is_(True), Recipe.is_recipe_of_day.is_(True))
        .order_by(Recipe.updated_at.desc())
        .limit(1)
    )
    result = await session.execute(statement)
    return result.scalar_one_or_none()


async def save_recipe(session: AsyncSession, recipe: Recipe) -> Recipe:
    recipe.updated_at = datetime.now(UTC)
    session.add(recipe)
    await session.commit()
    await session.refresh(recipe)
    return recipe


async def delete_recipe(session: AsyncSession, recipe: Recipe) -> None:
    await session.execute(delete(Favorite).where(Favorite.recipe_id == recipe.id))
    await session.execute(
        delete(ShoppingItem).where(ShoppingItem.recipe_id == recipe.id)
    )
    await session.delete(recipe)
    await session.commit()


async def set_recipe_of_day(session: AsyncSession, recipe: Recipe) -> Recipe:
    await session.execute(update(Recipe).values(is_recipe_of_day=False))
    recipe.is_recipe_of_day = True
    recipe.is_published = True
    return await save_recipe(session, recipe)
