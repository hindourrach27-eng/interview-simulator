from typing import Annotated, List
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from ..auth import get_current_user, require_admin
from ..database import get_database
from ..models import UserInDB
from .schemas import GlobalStatsOut, UserStatOut, UserDetailOut

router = APIRouter(tags=["admin"], prefix="/admin")
DatabaseDep = Annotated[AsyncIOMotorDatabase, Depends(get_database)]
CurrentUser = Annotated[UserInDB, Depends(get_current_user)]


@router.get("/users", response_model=List[UserStatOut])
async def get_all_users_stats(
    database: DatabaseDep,
    _: Annotated[UserInDB, Depends(require_admin)],
):
    """Liste tous les utilisateurs NORMAUX avec leurs stats (admin only) - Les admins ne sont pas listés"""
    
    # Récupérer seulement les utilisateurs normaux (pas les admins)
    users_cursor = database["users"].find({"role": "user"}).sort("created_at", -1)
    users = await users_cursor.to_list(length=None)

    if not users:
        return []

    users_stats = []

    for user in users:
        user_id = str(user["_id"])
        
        # Compter les sessions
        sessions_cursor = database["interviews"].find({
            "user_id": user_id,
            "status": "completed"
        })
        sessions = await sessions_cursor.to_list(length=None)
        total_sessions_user = len(sessions)

        # Compter les tentatives et récupérer les scores
        attempts_cursor = database["attempts"].find({"user_id": user_id})
        attempts = await attempts_cursor.to_list(length=None)
        total_attempts_user = len(attempts)

        # Récupérer les scores
        evaluations_cursor = database["evaluations"].find({"user_id": user_id})
        evaluations = await evaluations_cursor.to_list(length=None)
        
        scores = [e["score"] for e in evaluations]
        avg_score = round(sum(scores) / len(scores)) if scores else None
        best_score = max(scores) if scores else None

        users_stats.append(UserStatOut(
            user_id=user_id,
            email=user.get("email", ""),
            role=user.get("role", "user"),
            created_at=user.get("created_at"),
            total_sessions=total_sessions_user,
            average_score=avg_score,
            best_score=best_score,
            total_attempts=total_attempts_user,
        ))

    return users_stats


@router.get("/users/{user_id}", response_model=UserDetailOut)
async def get_user_detail(
    user_id: str,
    database: DatabaseDep,
    _: Annotated[UserInDB, Depends(require_admin)],
):
    """Détails complet d'un utilisateur avec ses sessions (admin only)"""
    
    try:
        oid = ObjectId(user_id)
    except Exception:
        raise HTTPException(status_code=400, detail="ID utilisateur invalide.")

    user = await database["users"].find_one({"_id": oid})
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable.")

    # Récupérer ses sessions
    sessions_cursor = database["interviews"].find({
        "user_id": user_id,
        "status": "completed"
    }).sort("created_at", -1)
    sessions = await sessions_cursor.to_list(length=100)

    sessions_detail = []
    scores = []

    for session in sessions:
        session_id = str(session["_id"])
        
        # Récupérer les tentatives et évaluations
        attempts_cursor = database["attempts"].find({"interview_id": session_id})
        attempts = await attempts_cursor.to_list(length=None)
        
        session_scores = []
        for attempt in attempts:
            evaluation = await database["evaluations"].find_one({
                "attempt_id": str(attempt["_id"])
            })
            if evaluation:
                session_scores.append(evaluation["score"])

        avg_session_score = round(sum(session_scores) / len(session_scores)) if session_scores else 0
        scores.extend(session_scores)

        sessions_detail.append({
            "interview_id": session_id,
            "difficulty": session.get("difficulty", ""),
            "score": avg_session_score,
            "question_count": len(session.get("questions", [])),
            "created_at": session.get("created_at"),
        })

    avg_score = round(sum(scores) / len(scores)) if scores else None
    best_score = max(scores) if scores else None

    return UserDetailOut(
        user_id=user_id,
        email=user.get("email", ""),
        role=user.get("role", "user"),
        created_at=user.get("created_at"),
        total_sessions=len(sessions),
        average_score=avg_score,
        best_score=best_score,
        sessions=sessions_detail,
    )


@router.get("/stats")
async def get_admin_stats(
    database: DatabaseDep,
    _: Annotated[UserInDB, Depends(require_admin)],
):
    """Stats globales avancées pour le dashboard admin"""
    
    # Compter utilisateurs par rôle
    total_users = await database["users"].count_documents({})
    admins = await database["users"].count_documents({"role": "admin"})
    normal_users = total_users - admins

    # Compter sessions et tentatives
    total_sessions = await database["interviews"].count_documents({"status": "completed"})
    total_attempts = await database["attempts"].count_documents({})

    # Récupérer tous les scores
    evaluations_cursor = database["evaluations"].find({})
    evaluations = await evaluations_cursor.to_list(length=None)
    scores = [e["score"] for e in evaluations]

    # Distribuer les scores par niveau
    excellent = len([s for s in scores if s >= 80])
    very_good = len([s for s in scores if 60 <= s < 80])
    good = len([s for s in scores if 40 <= s < 60])
    needs_work = len([s for s in scores if s < 40])

    avg_score = round(sum(scores) / len(scores)) if scores else 0
    best_score = max(scores) if scores else 0

    return {
        "total_users": total_users,
        "admins": admins,
        "normal_users": normal_users,
        "total_sessions": total_sessions,
        "total_attempts": total_attempts,
        "average_score_global": avg_score,
        "best_score_global": best_score,
        "score_distribution": {
            "excellent": excellent,  # 80+
            "very_good": very_good,   # 60-80
            "good": good,              # 40-60
            "needs_work": needs_work,  # <40
        },
        "difficulty_breakdown": await get_difficulty_breakdown(database),
    }


async def get_difficulty_breakdown(database):
    """Répartition par difficulté"""
    easy = await database["interviews"].count_documents({
        "difficulty": "easy",
        "status": "completed"
    })
    medium = await database["interviews"].count_documents({
        "difficulty": "medium",
        "status": "completed"
    })
    hard = await database["interviews"].count_documents({
        "difficulty": "hard",
        "status": "completed"
    })
    
    return {"easy": easy, "medium": medium, "hard": hard}


@router.delete("/users/{user_id}")
async def delete_user_data(
    user_id: str,
    database: DatabaseDep,
    current_admin: Annotated[UserInDB, Depends(require_admin)],
):
    """Supprimer tous les données d'un utilisateur (admin only) - Impossible de supprimer un admin"""
    
    # Empêcher l'admin de se supprimer lui-même
    if str(current_admin.id) == user_id:
        raise HTTPException(status_code=400, detail="Vous ne pouvez pas supprimer votre propre compte.")
    
    try:
        oid = ObjectId(user_id)
    except Exception:
        raise HTTPException(status_code=400, detail="ID utilisateur invalide.")

    user = await database["users"].find_one({"_id": oid})
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable.")

    # SÉCURITÉ: Empêcher la suppression d'un admin
    if user.get("role") == "admin":
        raise HTTPException(
            status_code=403, 
            detail="Impossible de supprimer un compte administrateur."
        )

    # Supprimer les entretiens, tentatives, évaluations
    interviews = await database["interviews"].find({"user_id": user_id}).to_list(length=None)
    for interview in interviews:
        interview_id = str(interview["_id"])
        attempts = await database["attempts"].find({"interview_id": interview_id}).to_list(length=None)
        for attempt in attempts:
            await database["evaluations"].delete_many({"attempt_id": str(attempt["_id"])})
        await database["attempts"].delete_many({"interview_id": interview_id})
    
    await database["interviews"].delete_many({"user_id": user_id})
    await database["attempts"].delete_many({"user_id": user_id})
    await database["evaluations"].delete_many({"user_id": user_id})
    await database["reports"].delete_many({"user_id": user_id})

    # Supprimer l'utilisateur
    await database["users"].delete_one({"_id": oid})

    return {"message": f"Utilisateur et ses données supprimés."}
