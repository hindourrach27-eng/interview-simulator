from datetime import datetime, timedelta, timezone
from typing import Annotated

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
from motor.motor_asyncio import AsyncIOMotorDatabase
from passlib.context import CryptContext
from pydantic import BaseModel

from .config import settings
from .database import get_database
from .models import UserInDB
from .schemas import Token, TokenData, UserCreate, UserLogin, UserOut


router = APIRouter(prefix="/auth", tags=["auth"])

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

# Dépendance FastAPI pour injecter la base de données dans les routes
DatabaseDep = Annotated[AsyncIOMotorDatabase, Depends(get_database)]


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict, expires_delta: timedelta | None = None) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta
        if expires_delta
        else timedelta(minutes=settings.jwt_access_token_expires_minutes)
    )
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(
        to_encode, settings.jwt_secret_key, algorithm=settings.jwt_algorithm
    )
    return encoded_jwt


async def get_user_by_email(
    email: str, database: AsyncIOMotorDatabase
) -> UserInDB | None:
    raw_user = await database["users"].find_one({"email": email})
    if raw_user:
        return UserInDB(**raw_user)
    return None


async def authenticate_user(
    email: str, password: str, database: AsyncIOMotorDatabase
) -> UserInDB | None:
    user = await get_user_by_email(email, database)
    if not user:
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user


@router.post("/signup", response_model=UserOut, status_code=status.HTTP_201_CREATED)
async def signup(payload: UserCreate, database: DatabaseDep):
    existing = await database["users"].find_one({"email": payload.email})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Un utilisateur avec cet email existe déjà.",
        )

    hashed = hash_password(payload.password)

    # On construit le document à insérer sans champ _id explicite
    # pour laisser MongoDB générer correctement l'ObjectId.
    # SECURITE: role toujours force a "user" au signup
    now = datetime.utcnow()
    doc = {
        "email": payload.email,
        "hashed_password": hashed,
        "role": "user",
        "created_at": now,
    }

    result = await database["users"].insert_one(doc)

    return UserOut(
        id=str(result.inserted_id),
        email=doc["email"],
        role=doc["role"],
        created_at=doc["created_at"],
    )


@router.post("/login", response_model=Token)
async def login(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    database: DatabaseDep,
):
    # OAuth2PasswordRequestForm (Swagger / formulaire)
    user = await authenticate_user(form_data.username, form_data.password, database)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou mot de passe invalide.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(
        data={"sub": str(user.id), "role": user.role},
    )
    return Token(access_token=access_token)


@router.post("/login/json", response_model=Token)
async def login_json(payload: UserLogin, database: DatabaseDep):
    """Connexion avec body JSON (email, password). Utilisé par le frontend."""
    user = await authenticate_user(payload.email, payload.password, database)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou mot de passe invalide.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(
        data={"sub": str(user.id), "role": user.role},
    )
    return Token(access_token=access_token)


async def get_current_user(
    token: Annotated[str, Depends(oauth2_scheme)],
    database: DatabaseDep,
) -> UserInDB:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Impossible de valider les identifiants.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(
            token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm]
        )
        user_id: str | None = payload.get("sub")
        role: str | None = payload.get("role")
        if user_id is None:
            raise credentials_exception
        token_data = TokenData(user_id=user_id, role=role)
    except JWTError:
        raise credentials_exception

    raw_user = await database["users"].find_one({"_id": ObjectId(token_data.user_id)})
    if raw_user is None:
        raise credentials_exception

    return UserInDB(**raw_user)


async def require_admin(
    current_user: Annotated[UserInDB, Depends(get_current_user)],
) -> UserInDB:
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Accès réservé aux administrateurs.",
        )
    return current_user


# Schemas pour la promotion d'utilisateur
class PromoteUserRequest(BaseModel):
    user_id: str


class PromoteUserResponse(BaseModel):
    message: str
    user_id: str
    new_role: str


@router.post("/promote-to-admin", response_model=PromoteUserResponse)
async def promote_to_admin(
    payload: PromoteUserRequest,
    database: DatabaseDep,
    admin_user: Annotated[UserInDB, Depends(require_admin)],
):
    """Promouvoir un utilisateur en admin (admin only)"""
    try:
        user_oid = ObjectId(payload.user_id)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="ID utilisateur invalide.",
        )

    user = await database["users"].find_one({"_id": user_oid})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Utilisateur introuvable.",
        )

    result = await database["users"].update_one(
        {"_id": user_oid},
        {"$set": {"role": "admin"}},
    )

    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Impossible de mettre à jour l'utilisateur.",
        )

    return PromoteUserResponse(
        message=f"L'utilisateur {user.get('email')} a été promu en administrateur.",
        user_id=payload.user_id,
        new_role="admin",
    )
