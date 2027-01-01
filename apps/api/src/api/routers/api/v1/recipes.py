from typing import Annotated

from db.accessors import favorites as favorite_accessors
from db.accessors import recipes as recipe_accessors
from db.models.recipe import Recipe
from fastapi import APIRouter, HTTPException, Path, Query, Response, status

from api.auth import CurrentUser
from api.dependencies import SessionDep
from api.schemas import RecipeRead

router = APIRouter(tags=["recipes"])


@router.get("", response_model=list[RecipeRead])
async def list_recipes(
    session: SessionDep,
    query: Annotated[str | None, Query(max_length=100)] = None,
    category: Annotated[str | None, Query(max_length=80)] = None,
) -> list[Recipe]:
    return await recipe_accessors.list_recipes(session, query=query, category=category)


@router.get("/of-day", response_model=RecipeRead)
async def get_recipe_of_day(session: SessionDep) -> Recipe:
    recipe = await recipe_accessors.get_recipe_of_day(session)
    if recipe is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Aucune recette du jour"
        )
    return recipe


@router.get("/{recipe_id}", response_model=RecipeRead)
async def get_recipe(
    session: SessionDep, recipe_id: Annotated[int, Path(ge=1)]
) -> Recipe:
    recipe = await recipe_accessors.get_recipe(session, recipe_id)
    if recipe is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Recette introuvable"
        )
    return recipe


@router.put("/{recipe_id}/favorite", status_code=status.HTTP_204_NO_CONTENT)
async def add_favorite(
    session: SessionDep,
    user: CurrentUser,
    recipe_id: Annotated[int, Path(ge=1)],
) -> Response:
    recipe = await recipe_accessors.get_recipe(session, recipe_id)
    if recipe is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Recette introuvable"
        )
    await favorite_accessors.add_favorite(session, user.id, recipe)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.delete("/{recipe_id}/favorite", status_code=status.HTTP_204_NO_CONTENT)
async def remove_favorite(
    session: SessionDep,
    user: CurrentUser,
    recipe_id: Annotated[int, Path(ge=1)],
) -> Response:
    await favorite_accessors.remove_favorite(session, user.id, recipe_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
