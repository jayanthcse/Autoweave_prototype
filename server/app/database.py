from sqlmodel import SQLModel, create_engine
import os

DB_URL = os.getenv("DATABASE_URL", "sqlite:///./autoweave.db")
engine = create_engine(DB_URL, echo=False)

def create_db_and_tables():
    SQLModel.metadata.create_all(engine)
