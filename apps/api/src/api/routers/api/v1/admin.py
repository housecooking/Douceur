from typing import Annotated

from db.accessors import recipes as recipe_accessors
from db.models.recipe import Recipe
from fastapi import APIRouter, Depends, HTTPException, Path, Response, status

from api.auth import require_admin
from api.dependencies import SessionDep
from api.schemas import RecipeInput, RecipeRead

router = APIRouter(tags=["admin"], dependencies=[Depends(require_admin)])


@router.get("/recipes", response_model=list[RecipeRead])
async def list_admin_recipes(session: SessionDep) -> list[Recipe]:
    return await recipe_accessors.list_recipes(session, include_unpublished=True)


@router.post("/recipes", response_model=RecipeRead, status_code=status.HTTP_201_CREATED)
async def create_recipe(session: SessionDep, payload: RecipeInput) -> Recipe:
    recipe = Recipe(**payload.model_dump(), image_url=payload.image_url or None)
    return await recipe_accessors.save_recipe(session, recipe)


@router.get("/recipes/{recipe_id}", response_model=RecipeRead)
async def get_admin_recipe(
    session: SessionDep, recipe_id: Annotated[int, Path(ge=1)]
) -> Recipe:
    recipe = await recipe_accessors.get_recipe(
        session, recipe_id, include_unpublished=True
    )
    if recipe is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Recette introuvable"
        )
    return recipe


@router.put("/recipes/{recipe_id}", response_model=RecipeRead)
async def update_recipe(
    session: SessionDep,
    recipe_id: Annotated[int, Path(ge=1)],
    payload: RecipeInput,
) -> Recipe:
    recipe = await recipe_accessors.get_recipe(
        session, recipe_id, include_unpublished=True
    )
    if recipe is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Recette introuvable"
        )
    for field, value in payload.model_dump().items():
        setattr(recipe, field, value)
    recipe.image_url = payload.image_url or None
    return await recipe_accessors.save_recipe(session, recipe)


@router.delete("/recipes/{recipe_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_admin_recipe(
    session: SessionDep, recipe_id: Annotated[int, Path(ge=1)]
) -> Response:
    recipe = await recipe_accessors.get_recipe(
        session, recipe_id, include_unpublished=True
    )
    if recipe is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Recette introuvable"
        )
    await recipe_accessors.delete_recipe(session, recipe)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/recipes/{recipe_id}/feature", response_model=RecipeRead)
async def feature_recipe(
    session: SessionDep, recipe_id: Annotated[int, Path(ge=1)]
) -> Recipe:
    recipe = await recipe_accessors.get_recipe(
        session, recipe_id, include_unpublished=True
    )
    if recipe is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Recette introuvable"
        )
    return await recipe_accessors.set_recipe_of_day(session, recipe)
