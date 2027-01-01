from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from db.models.recipe import Recipe
from db.models.shopping_item import ShoppingItem


async def list_items(session: AsyncSession, user_id: str) -> list[ShoppingItem]:
    statement = (
        select(ShoppingItem)
        .where(ShoppingItem.user_id == user_id)
        .order_by(ShoppingItem.checked, ShoppingItem.id)
    )
    result = await session.execute(statement)
    return list(result.scalars().all())


async def get_item(
    session: AsyncSession, user_id: str, item_id: int
) -> ShoppingItem | None:
    statement = select(ShoppingItem).where(
        ShoppingItem.user_id == user_id, ShoppingItem.id == item_id
    )
    result = await session.execute(statement)
    return result.scalar_one_or_none()


async def add_item(
    session: AsyncSession,
    *,
    user_id: str,
    name: str,
    quantity: str,
    recipe_id: int | None = None,
) -> ShoppingItem:
    item = ShoppingItem(
        user_id=user_id, recipe_id=recipe_id, name=name, quantity=quantity
    )
    session.add(item)
    await session.commit()
    await session.refresh(item)
    return item


async def add_recipe_items(session: AsyncSession, user_id: str, recipe: Recipe) -> None:
    statement = select(ShoppingItem).where(ShoppingItem.user_id == user_id)
    result = await session.execute(statement)
    existing = {item.name.casefold() for item in result.scalars().all()}
    for ingredient in recipe.ingredients:
        if ingredient.casefold() not in existing:
            session.add(
                ShoppingItem(user_id=user_id, recipe_id=recipe.id, name=ingredient)
            )
            existing.add(ingredient.casefold())
    await session.commit()


async def set_checked(
    session: AsyncSession, item: ShoppingItem, checked: bool
) -> ShoppingItem:
    item.checked = checked
    session.add(item)
    await session.commit()
    await session.refresh(item)
    return item


async def delete_item(session: AsyncSession, item: ShoppingItem) -> None:
    await session.delete(item)
    await session.commit()
