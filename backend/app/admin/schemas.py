from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel


class UserStatOut(BaseModel):
    """Stat d'un utilisateur"""
    user_id: str
    email: str
    role: str = "user"
    created_at: datetime
    total_sessions: int
    average_score: Optional[int] = None
    best_score: Optional[int] = None
    total_attempts: int


class GlobalStatsOut(BaseModel):
    """Stats globales du système"""
    total_users: int
    total_sessions: int
    total_attempts: int
    average_score_global: Optional[int] = None
    best_score_global: Optional[int] = None
    users_with_stats: List[UserStatOut]


class UserDetailOut(BaseModel):
    """Détail complet d'un utilisateur"""
    user_id: str
    email: str
    role: str
    created_at: datetime
    total_sessions: int
    average_score: Optional[int] = None
    best_score: Optional[int] = None
    sessions: List[dict]
