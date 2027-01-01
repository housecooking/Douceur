from typing import Annotated

from db.accessors import favorites as favorite_accessors
from db.accessors import recipes as recipe_accessors
from db.accessors import shopping_list as shopping_accessors
from db.models.recipe import Recipe
from db.models.shopping_item import ShoppingItem
from fastapi import APIRouter, HTTPException, Path, Response, status

from api.auth import CurrentUser
from api.dependencies import SessionDep
from api.schemas import (
    IdentityRead,
    RecipeRead,
    ShoppingItemCheckInput,
    ShoppingItemInput,
    ShoppingItemRead,
)

router = APIRouter(tags=["me"])


@router.get("", response_model=IdentityRead)
async def get_me(user: CurrentUser) -> IdentityRead:
    return IdentityRead(id=user.id, email=user.email, is_admin=user.is_admin)


@router.get("/favorites", response_model=list[RecipeRead])
async def list_favorites(session: SessionDep, user: CurrentUser) -> list[Recipe]:
    return await favorite_accessors.list_favorite_recipes(session, user.id)


@router.get("/shopping-list", response_model=list[ShoppingItemRead])
async def list_shopping_items(
    session: SessionDep, user: CurrentUser
) -> list[ShoppingItem]:
    return await shopping_accessors.list_items(session, user.id)


@router.post(
    "/shopping-list/items",
    response_model=ShoppingItemRead,
    status_code=status.HTTP_201_CREATED,
)
async def add_shopping_item(
    session: SessionDep,
    user: CurrentUser,
    payload: ShoppingItemInput,
) -> ShoppingItem:
    recipe_id = payload.recipe_id
    if (
        recipe_id is not None
        and await recipe_accessors.get_recipe(session, recipe_id) is None
    ):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Recette introuvable"
        )
    return await shopping_accessors.add_item(
        session,
        user_id=user.id,
        name=payload.name,
        quantity=payload.quantity,
        recipe_id=recipe_id,
    )


@router.post(
    "/shopping-list/from-recipe/{recipe_id}", response_model=list[ShoppingItemRead]
)
async def add_recipe_to_shopping_list(
    session: SessionDep,
    user: CurrentUser,
    recipe_id: Annotated[int, Path(ge=1)],
) -> list[ShoppingItem]:
    recipe = await recipe_accessors.get_recipe(session, recipe_id)
    if recipe is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Recette introuvable"
        )
    await shopping_accessors.add_recipe_items(session, user.id, recipe)
    return await shopping_accessors.list_items(session, user.id)


@router.patch("/shopping-list/items/{item_id}", response_model=ShoppingItemRead)
async def check_shopping_item(
    session: SessionDep,
    user: CurrentUser,
    item_id: Annotated[int, Path(ge=1)],
    payload: ShoppingItemCheckInput,
) -> ShoppingItem:
    item = await shopping_accessors.get_item(session, user.id, item_id)
    if item is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Article introuvable"
        )
    return await shopping_accessors.set_checked(session, item, payload.checked)


@router.delete("/shopping-list/items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_shopping_item(
    session: SessionDep,
    user: CurrentUser,
    item_id: Annotated[int, Path(ge=1)],
) -> Response:
    item = await shopping_accessors.get_item(session, user.id, item_id)
    if item is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Article introuvable"
        )
    await shopping_accessors.delete_item(session, item)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
