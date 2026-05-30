from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .auth import router as auth_router, get_current_user, require_admin
from .database import close_mongo_connection, connect_to_mongo
from .models import UserInDB
from .interviews.routes import router as interviews_router
from .admin.routes import router as admin_router

app = FastAPI(title="Interview Simulator API")

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_event() -> None:
    await connect_to_mongo()


@app.on_event("shutdown")
async def shutdown_event() -> None:
    await close_mongo_connection()


app.include_router(auth_router)
app.include_router(interviews_router)
app.include_router(admin_router)


@app.get("/users/me")
async def read_current_user(user: UserInDB = Depends(get_current_user)):
    return {
        "id": user.id,
        "email": user.email,
        "role": user.role,
        "created_at": user.created_at,
    }


@app.get("/")
async def root():
    return {"message": "Interview Simulator API is running"}