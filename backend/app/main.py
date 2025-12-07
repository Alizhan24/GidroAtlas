from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import auth, objects, priority

app = FastAPI(
    title="GidroAtlas API",
    description="API for GidroAtlas - Water Resources Management System",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(objects.router)
app.include_router(priority.router)


@app.get("/")
async def root():
    return {"message": "GidroAtlas API", "version": "1.0.0"}


@app.get("/health")
async def health():
    return {"status": "healthy"}

