import pytest
from api.schemas import RecipeInput
from conftest import build_app
from pydantic import ValidationError


def recipe_payload() -> dict[str, object]:
    return {
        "title": "Gâteau au chocolat",
        "description": "Un gâteau moelleux",
        "category": "Gâteaux",
        "prep_time_minutes": 30,
        "difficulty": "Facile",
        "servings": 6,
        "ingredients": ["chocolat", "farine", "œufs"],
        "steps": ["Faire fondre le chocolat", "Mélanger", "Cuire"],
        "allergens": ["gluten", "œufs"],
        "is_published": True,
    }


def test_recipe_input_requires_allergens() -> None:
    payload = recipe_payload()
    del payload["allergens"]
    with pytest.raises(ValidationError):
        RecipeInput.model_validate(payload)


def test_recipe_input_allows_no_allergens() -> None:
    payload = recipe_payload()
    payload["allergens"] = []
    recipe = RecipeInput.model_validate(payload)
    assert recipe.allergens == []


def test_api_serves_douceur_routes() -> None:
    paths = build_app().openapi()["paths"]
    assert {
        "/api/v1/recipes",
        "/api/v1/recipes/of-day",
        "/api/v1/recipes/{recipe_id}",
        "/api/v1/recipes/{recipe_id}/favorite",
        "/api/v1/me",
        "/api/v1/me/favorites",
        "/api/v1/me/shopping-list",
        "/api/v1/admin/recipes",
        "/api/v1/admin/recipes/{recipe_id}",
        "/api/v1/admin/recipes/{recipe_id}/feature",
    } <= set(paths)
