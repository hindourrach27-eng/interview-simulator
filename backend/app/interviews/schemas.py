from datetime import datetime
from typing import List, Literal, Optional
from pydantic import BaseModel

StatusType = Literal["in_progress", "completed"]

class InterviewStart(BaseModel):
    difficulty: Literal["easy", "medium", "hard"] = "medium"
    count: int = 5

class AnswerSubmit(BaseModel):
    question_id: str
    answer_text: str

class QuestionInInterview(BaseModel):
    id: str
    text: str
    category: str
    difficulty: str

class InterviewStartOut(BaseModel):
    interview_id: str
    difficulty: str
    questions: List[QuestionInInterview]

class AttemptOut(BaseModel):
    attempt_id: str
    question_id: str
    answer_text: str
    created_at: datetime

class AnalysisOut(BaseModel):
    score: int
    mastery_level: str
    strengths: List[str]
    improvements: List[str]
    recommended_answer: str

class FinalReportOut(BaseModel):
    """Rapport final d'entretien avec synthèse"""
    interview_id: str
    overall_score: int
    performance_level: str
    overall_feedback: str
    key_strengths_summary: str
    areas_to_improve: str
    motivational_quote: str
    next_steps: List[str]
    created_at: datetime

class InterviewOut(BaseModel):
    id: str
    difficulty: str
    status: StatusType
    created_at: datetime
    question_count: int
    final_score: Optional[int] = None

class InterviewDetailOut(BaseModel):
    id: str
    difficulty: str
    status: StatusType
    created_at: datetime
    attempts: List[dict]
    final_report: Optional[FinalReportOut] = None