from datetime import UTC, datetime

from sqlmodel import Field, SQLModel


class ShoppingItem(SQLModel, table=True):
    __tablename__ = "shopping_item"

    id: int | None = Field(default=None, primary_key=True)
    user_id: str = Field(index=True, max_length=200)
    recipe_id: int | None = Field(default=None, index=True)
    name: str = Field(max_length=200)
    quantity: str = Field(default="", max_length=200)
    checked: bool = Field(default=False)
    created_at: datetime = Field(default_factory=lambda: datetime.now(UTC))
