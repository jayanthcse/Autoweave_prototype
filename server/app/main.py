from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from .database import create_db_and_tables
from .routes.workflows import router as workflows_router

app = FastAPI(title="AutoWeave Server", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def on_startup():
    create_db_and_tables()

@app.get("/")
async def root():
    return {"status": "ok", "service": "autoweave"}

app.include_router(workflows_router, prefix="", tags=["workflows"])
