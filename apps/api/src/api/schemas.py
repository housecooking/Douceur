from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

NonEmptyString = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class RecipeInput(BaseModel):
    title: NonEmptyString = Field(max_length=200)
    description: str = ""
    image_url: str | None = Field(default=None, max_length=2048)
    category: NonEmptyString = Field(default="Desserts", max_length=80)
    prep_time_minutes: int = Field(ge=1, le=1440)
    difficulty: NonEmptyString = Field(default="Facile", max_length=40)
    servings: int = Field(default=4, ge=1, le=100)
    ingredients: list[NonEmptyString] = Field(min_length=1)
    steps: list[NonEmptyString] = Field(min_length=1)
    allergens: list[NonEmptyString]
    is_published: bool = False


class RecipeRead(RecipeInput):
    id: int
    is_recipe_of_day: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class IdentityRead(BaseModel):
    id: str
    email: str | None = None
    is_admin: bool


class ShoppingItemInput(BaseModel):
    name: NonEmptyString = Field(max_length=200)
    quantity: str = Field(default="", max_length=200)
    recipe_id: int | None = None


class ShoppingItemCheckInput(BaseModel):
    checked: bool


class ShoppingItemRead(BaseModel):
    id: int
    recipe_id: int | None = None
    name: str
    quantity: str
    checked: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
