from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from . import models
from .database import engine
from .routers import user, item, task

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="FastAPI + PostgreSQL Backend",
    description="Backend API with JWT Authentication and CRUD operations",
    version="1.0.0"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(user.router)
app.include_router(item.router)
app.include_router(task.router)

@app.get("/")
def root():
    return {"message": "FastAPI server is running"}