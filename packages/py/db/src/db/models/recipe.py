from datetime import UTC, datetime

from sqlalchemy import JSON, Column
from sqlmodel import Field, SQLModel


def utc_now() -> datetime:
    return datetime.now(UTC)


class Recipe(SQLModel, table=True):
    __tablename__ = "recipe"

    id: int | None = Field(default=None, primary_key=True)
    title: str = Field(max_length=200)
    description: str = Field(default="")
    image_url: str | None = Field(default=None, max_length=2048)
    category: str = Field(default="Desserts", max_length=80)
    prep_time_minutes: int = Field(ge=1, le=1440)
    difficulty: str = Field(default="Facile", max_length=40)
    servings: int = Field(default=4, ge=1, le=100)
    ingredients: list[str] = Field(
        default_factory=list, sa_column=Column(JSON, nullable=False)
    )
    steps: list[str] = Field(
        default_factory=list, sa_column=Column(JSON, nullable=False)
    )
    allergens: list[str] = Field(
        default_factory=list, sa_column=Column(JSON, nullable=False)
    )
    is_published: bool = Field(default=False)
    is_recipe_of_day: bool = Field(default=False)
    created_at: datetime = Field(default_factory=utc_now)
    updated_at: datetime = Field(default_factory=utc_now)
