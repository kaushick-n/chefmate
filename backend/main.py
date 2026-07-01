from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from sqlmodel import SQLModel, create_engine, Session, select

from models import User, PantryItem, Recipe, SavedRecipeLink

import os
from dotenv import load_dotenv

from google import genai
from google.genai import types
from models import StructuredRecipe

load_dotenv()

gemini_key = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=gemini_key)


db_pass = os.getenv("DB_PASSWORD")
DATABASE_URL = F"postgresql://postgres:{db_pass}@localhost:5432/chefmate"

if not db_pass:
    print("Could not find db password")
    exit(1)
if not gemini_key:
    print("Could not find gemini api key")
    exit(1)

engine = create_engine(DATABASE_URL)

@asynccontextmanager
async def lifespan(app: FastAPI):
    SQLModel.metadata.create_all(engine)
    print("Database architecture verified and tables generated successfully")

    yield
    
    print("Server shutting down cleanly")

app = FastAPI(lifespan=lifespan)

@app.post("/register")
def register_user(incoming_user: User):
    with Session(engine) as session:
        existing = session.query(User).filter(User.email == incoming_user.email).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered!")
        session.add(incoming_user)
        session.commit()
        return {"message": "User registered successfully!"}
    
@app.post("/pantry")
def add_pantry_item(item: PantryItem):
    with Session(engine) as session:
        session.add(item)
        session.commit()
        session.refresh(item)
        return {"message": "Ingredient added successfully ","item":item}

@app.get("/pantry")
def get_pantry_items(current_user_id: int):
    print(f"Server received a fetch request for the user {current_user_id}")
    with Session(engine) as session:
        statement = select(PantryItem).where(PantryItem.user_id == current_user_id)
        results = session.exec(statement).all()
        return results
    

@app.post("/pantry/generate_recipe")
def generate_recipe(current_user_id: int):
    with Session(engine) as session:
        statement = select(PantryItem).where(PantryItem.user_id == current_user_id)
        pantry_items = session.exec(statement).all()

        if not pantry_items:
            raise HTTPException(status_code=400, detail="Your pantry is empty! Add ingredients first")

        ingredients_names = [item.name for item in pantry_items]
        prompt = f"Create a delicious recipe using these ingredients: {', '.join(ingredients_names)}."

        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=StructuredRecipe,
            ),
        )
    return response.text