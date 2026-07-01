from sqlmodel import Field, SQLModel
from datetime import date

from pydantic import BaseModel

class User(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    email: str
    password_hash: str

class PantryItem(SQLModel, table=True):
    id: int | None =  Field(default=None, primary_key=True)
    name: str
    quantity: str
    expiry_date: date
    user_id: int = Field(foreign_key="user.id")

class Recipe(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    title: str
    instructions: str
    cook_time: str

class SavedRecipeLink(SQLModel, table=True):
    user_id: int = Field(foreign_key="user.id", primary_key=True)
    recipe_id: int = Field(foreign_key="recipe.id", primary_key=True)

class StructuredRecipe(BaseModel):
    title: str
    cook_time: str
    ingredients: list[str]
    instructions: list[str]

    