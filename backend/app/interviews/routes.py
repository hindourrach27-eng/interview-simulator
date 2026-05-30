from datetime import datetime
from typing import Annotated, List
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from motor.motor_asyncio import AsyncIOMotorDatabase
import PyPDF2
import io

from ..auth import get_current_user
from ..database import get_database
from ..models import UserInDB
from ..ai.huggingface import generate_questions_from_cv, analyze_answer, generate_interview_report
from .schemas import (
    AnswerSubmit,
    AnalysisOut,
    AttemptOut,
    InterviewDetailOut,
    InterviewOut,
    InterviewStart,
    InterviewStartOut,
    QuestionInInterview,
)

router = APIRouter(tags=["interviews"])
DatabaseDep = Annotated[AsyncIOMotorDatabase, Depends(get_database)]
CurrentUser = Annotated[UserInDB, Depends(get_current_user)]
MAX_SESSIONS = 100


def extract_text_from_pdf(file_bytes: bytes) -> str:
    reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
    text = ""
    for page in reader.pages:
        text += page.extract_text() or ""
    return text.strip()


async def cleanup_old_sessions(user_id: str, database) -> None:
    cursor = database["interviews"].find(
        {"user_id": user_id}
    ).sort("created_at", 1)
    all_sessions = await cursor.to_list(length=None)

    if len(all_sessions) >= MAX_SESSIONS:
        to_delete = all_sessions[:len(all_sessions) - MAX_SESSIONS + 1]
        for session in to_delete:
            session_id = str(session["_id"])
            attempts_cursor = database["attempts"].find({"interview_id": session_id})
            attempts = await attempts_cursor.to_list(length=100)
            for attempt in attempts:
                await database["evaluations"].delete_many({"attempt_id": str(attempt["_id"])})
            await database["attempts"].delete_many({"interview_id": session_id})
            await database["interviews"].delete_one({"_id": session["_id"]})


@router.post("/interviews/start", response_model=InterviewStartOut, status_code=status.HTTP_201_CREATED)
async def start_interview(
    database: DatabaseDep,
    current_user: CurrentUser,
    cv_file: UploadFile = File(...),
    difficulty: str = Form(default="medium"),
    count: int = Form(default=5),
):
    file_bytes = await cv_file.read()
    cv_text = extract_text_from_pdf(file_bytes)

    if not cv_text:
        raise HTTPException(status_code=400, detail="Impossible de lire le CV.")

    await cleanup_old_sessions(current_user.id, database)

    questions_raw = await generate_questions_from_cv(
        cv_text,
        count=count,
        difficulty=difficulty,
    )

    if not questions_raw:
        raise HTTPException(
            status_code=400,
            detail="Impossible de générer des questions. Réessaie.",
        )

    now = datetime.utcnow()
    questions_with_ids = []
    for i, q in enumerate(questions_raw):
        questions_with_ids.append({
            "id": f"q_{i}_{now.timestamp()}",
            "text": q["text"],
            "category": q.get("category", "Général"),
            "difficulty": difficulty,
        })

    interview_doc = {
        "user_id": current_user.id,
        "difficulty": difficulty,
        "questions": questions_with_ids,
        "questions_texts": [q["text"] for q in questions_with_ids],
        "status": "in_progress",
        "created_at": now,
    }

    result = await database["interviews"].insert_one(interview_doc)
    interview_id = str(result.inserted_id)

    return InterviewStartOut(
        interview_id=interview_id,
        difficulty=difficulty,
        questions=[QuestionInInterview(**q) for q in questions_with_ids],
    )


@router.post("/interviews/{interview_id}/answer")
async def submit_answer(
    interview_id: str,
    payload: AnswerSubmit,
    database: DatabaseDep,
    current_user: CurrentUser,
):
    try:
        oid = ObjectId(interview_id)
    except Exception:
        raise HTTPException(status_code=400, detail="ID invalide.")

    interview = await database["interviews"].find_one({"_id": oid})
    if not interview:
        raise HTTPException(status_code=404, detail="Session introuvable.")
    if interview["user_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Accès interdit.")
    if interview["status"] == "completed":
        raise HTTPException(status_code=400, detail="Session déjà terminée.")

    now = datetime.utcnow()
    attempt_doc = {
        "interview_id": interview_id,
        "user_id": current_user.id,
        "question_id": payload.question_id,
        "answer_text": payload.answer_text,
        "created_at": now,
    }
    result = await database["attempts"].insert_one(attempt_doc)
    attempt_id = str(result.inserted_id)

    # AUTO-ANALYZE
    question_data = next(
        (q for q in interview.get("questions", []) if q["id"] == payload.question_id),
        None,
    )
    if not question_data:
        raise HTTPException(status_code=404, detail="Question introuvable.")

    analysis = await analyze_answer(
        question=question_data["text"],
        answer=payload.answer_text,
        category=question_data.get("category", "Général"),
        difficulty=question_data.get("difficulty", "medium"),
    )

    await database["evaluations"].insert_one({
        "attempt_id": attempt_id,
        "user_id": current_user.id,
        "score": analysis["score"],
        "mastery_level": analysis["mastery_level"],
        "strengths": analysis["strengths"],
        "improvements": analysis["improvements"],
        "recommended_answer": analysis["recommended_answer"],
        "created_at": now,
    })

    return {
        "attempt_id": attempt_id,
        "question_id": payload.question_id,
        "answer_text": payload.answer_text,
        "created_at": now,
        "analysis": AnalysisOut(**analysis),
    }


@router.post("/attempts/{attempt_id}/analyze", response_model=AnalysisOut)
async def analyze_attempt(
    attempt_id: str,
    database: DatabaseDep,
    current_user: CurrentUser,
):
    try:
        oid = ObjectId(attempt_id)
    except Exception:
        raise HTTPException(status_code=400, detail="ID invalide.")

    attempt = await database["attempts"].find_one({"_id": oid})
    if not attempt:
        raise HTTPException(status_code=404, detail="Réponse introuvable.")
    if attempt["user_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Accès interdit.")

    interview = await database["interviews"].find_one(
        {"_id": ObjectId(attempt["interview_id"])}
    )
    question_data = next(
        (q for q in interview.get("questions", []) if q["id"] == attempt["question_id"]),
        None,
    )
    if not question_data:
        raise HTTPException(status_code=404, detail="Question introuvable.")

    analysis = await analyze_answer(
        question=question_data["text"],
        answer=attempt["answer_text"],
        category=question_data.get("category", "Général"),
        difficulty=question_data.get("difficulty", "medium"),
    )

    await database["evaluations"].insert_one({
        "attempt_id": attempt_id,
        "user_id": current_user.id,
        "score": analysis["score"],
        "mastery_level": analysis["mastery_level"],
        "strengths": analysis["strengths"],
        "improvements": analysis["improvements"],
        "recommended_answer": analysis["recommended_answer"],
        "created_at": datetime.utcnow(),
    })

    return AnalysisOut(**analysis)


@router.post("/interviews/{interview_id}/complete", response_model=dict)
async def complete_interview(
    interview_id: str,
    database: DatabaseDep,
    current_user: CurrentUser,
):
    try:
        oid = ObjectId(interview_id)
    except Exception:
        raise HTTPException(status_code=400, detail="ID invalide.")

    interview = await database["interviews"].find_one({"_id": oid})
    if not interview:
        raise HTTPException(status_code=404, detail="Session introuvable.")
    if interview["user_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Accès interdit.")

    # Récupérer tous les attempts et evaluations
    attempts_cursor = database["attempts"].find({"interview_id": interview_id})
    attempts = await attempts_cursor.to_list(length=100)

    all_strengths = []
    all_improvements = []
    all_scores = []

    for attempt in attempts:
        evaluation = await database["evaluations"].find_one({"attempt_id": str(attempt["_id"])})
        if evaluation:
            all_scores.append(evaluation["score"])
            all_strengths.extend(evaluation.get("strengths", []))
            all_improvements.extend(evaluation.get("improvements", []))

    avg_score = round(sum(all_scores) / len(all_scores)) if all_scores else 0

    # Générer rapport final via IA
    report = await generate_interview_report(
        avg_score=avg_score,
        all_strengths=all_strengths,
        all_improvements=all_improvements,
        difficulty=interview.get("difficulty", "medium"),
    )

    # Sauvegarder le rapport
    report_doc = {
        "interview_id": interview_id,
        "user_id": current_user.id,
        "overall_score": avg_score,
        "performance_level": report.get("performance_level", "À Améliorer"),
        "overall_feedback": report.get("overall_feedback", ""),
        "key_strengths_summary": report.get("key_strengths_summary", ""),
        "areas_to_improve": report.get("areas_to_improve", ""),
        "motivational_quote": report.get("motivational_quote", ""),
        "next_steps": report.get("next_steps", []),
        "created_at": datetime.utcnow(),
    }
    await database["reports"].insert_one(report_doc)

    # Mettre à jour le statut de l'interview et le score final
    await database["interviews"].update_one(
        {"_id": oid},
        {
            "$set": {
                "status": "completed",
                "final_score": avg_score,
            }
        },
    )

    return {
        "message": "Session terminée.",
        "final_score": avg_score,
        "report": report,
    }


@router.delete("/interviews/{interview_id}")
async def delete_interview(
    interview_id: str,
    database: DatabaseDep,
    current_user: CurrentUser,
):
    try:
        oid = ObjectId(interview_id)
    except Exception:
        raise HTTPException(status_code=400, detail="ID invalide.")

    interview = await database["interviews"].find_one({"_id": oid})
    if not interview:
        raise HTTPException(status_code=404, detail="Session introuvable.")
    if interview["user_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Accès interdit.")

    attempts_cursor = database["attempts"].find({"interview_id": interview_id})
    attempts = await attempts_cursor.to_list(length=100)
    for attempt in attempts:
        await database["evaluations"].delete_many({"attempt_id": str(attempt["_id"])})
    await database["attempts"].delete_many({"interview_id": interview_id})
    await database["interviews"].delete_one({"_id": oid})

    return {"message": "Session supprimée."}


@router.get("/stats")
async def get_stats(
    database: DatabaseDep,
    current_user: CurrentUser,
):
    cursor = database["interviews"].find(
        {"user_id": current_user.id, "status": "completed"}
    ).sort("created_at", 1)
    interviews = await cursor.to_list(length=100)

    if not interviews:
        return {
            "sessions": [],
            "total_sessions": 0,
            "average_score": 0,
            "best_score": 0,
            "last_score": 0,
        }

    all_evaluations_cursor = database["evaluations"].find(
        {"user_id": current_user.id}
    )
    all_evaluations = await all_evaluations_cursor.to_list(length=None)

    all_attempts_cursor = database["attempts"].find(
        {"user_id": current_user.id}
    )
    all_attempts = await all_attempts_cursor.to_list(length=None)

    eval_map = {e["attempt_id"]: e["score"] for e in all_evaluations}
    attempts_map = {}
    for a in all_attempts:
        iid = a["interview_id"]
        if iid not in attempts_map:
            attempts_map[iid] = []
        attempts_map[iid].append(str(a["_id"]))

    stats = []
    total_scores = []

    for interview in interviews:
        interview_id = str(interview["_id"])
        attempt_ids = attempts_map.get(interview_id, [])
        scores = [eval_map[aid] for aid in attempt_ids if aid in eval_map]

        if scores:
            avg = round(sum(scores) / len(scores))
            total_scores.append(avg)
            stats.append({
                "date": interview["created_at"].strftime("%d/%m"),
                "score": avg,
                "difficulty": interview["difficulty"],
                "question_count": len(interview.get("questions", [])),
            })

    return {
        "sessions": stats,
        "total_sessions": len(interviews),
        "average_score": round(sum(total_scores) / len(total_scores)) if total_scores else 0,
        "best_score": max(total_scores) if total_scores else 0,
        "last_score": total_scores[-1] if total_scores else 0,
    }


@router.get("/history", response_model=List[InterviewOut])
async def get_history(
    database: DatabaseDep,
    current_user: CurrentUser,
):
    cursor = database["interviews"].find(
        {"user_id": current_user.id}
    ).sort("created_at", -1)
    docs = await cursor.to_list(length=100)

    return [
        InterviewOut(
            id=str(doc["_id"]),
            difficulty=doc["difficulty"],
            status=doc["status"],
            created_at=doc["created_at"],
            question_count=len(doc.get("questions", [])),
            final_score=doc.get("final_score"),
        )
        for doc in docs
    ]


@router.get("/interviews/{interview_id}/report")
async def get_final_report(
    interview_id: str,
    database: DatabaseDep,
    current_user: CurrentUser,
):
    try:
        oid = ObjectId(interview_id)
    except Exception:
        raise HTTPException(status_code=400, detail="ID invalide.")

    interview = await database["interviews"].find_one({"_id": oid})
    if not interview:
        raise HTTPException(status_code=404, detail="Session introuvable.")
    if interview["user_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Accès interdit.")

    report = await database["reports"].find_one({"interview_id": interview_id})
    if not report:
        raise HTTPException(status_code=404, detail="Rapport introuvable.")

    return {
        "interview_id": str(report["_id"]),
        "overall_score": report["overall_score"],
        "performance_level": report["performance_level"],
        "overall_feedback": report["overall_feedback"],
        "key_strengths_summary": report["key_strengths_summary"],
        "areas_to_improve": report["areas_to_improve"],
        "motivational_quote": report["motivational_quote"],
        "next_steps": report["next_steps"],
        "created_at": report["created_at"],
    }


@router.get("/history/{interview_id}", response_model=InterviewDetailOut)
async def get_interview_detail(
    interview_id: str,
    database: DatabaseDep,
    current_user: CurrentUser,
):
    try:
        oid = ObjectId(interview_id)
    except Exception:
        raise HTTPException(status_code=400, detail="ID invalide.")

    interview = await database["interviews"].find_one({"_id": oid})
    if not interview:
        raise HTTPException(status_code=404, detail="Session introuvable.")
    if interview["user_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Accès interdit.")

    # Chercher attempts en utilisant l'ObjectId converti pour la cohérence
    cursor = database["attempts"].find({"interview_id": str(oid)})
    attempts = await cursor.to_list(length=100)

    attempts_out = []
    for a in attempts:
        question_data = next(
            (q for q in interview.get("questions", []) if q["id"] == a["question_id"]),
            None,
        )
        question_text = question_data["text"] if question_data else "Question introuvable"

        evaluation = await database["evaluations"].find_one({"attempt_id": str(a["_id"])})

        attempts_out.append({
            "attempt_id": str(a["_id"]),
            "question_id": a["question_id"],
            "question_text": question_text,
            "answer_text": a["answer_text"],
            "created_at": a["created_at"],
            "analysis": {
                "score": evaluation.get("score"),
                "mastery_level": evaluation.get("mastery_level"),
                "strengths": evaluation.get("strengths", []),
                "improvements": evaluation.get("improvements", []),
                "recommended_answer": evaluation.get("recommended_answer", ""),
            } if evaluation else None,
        })

    # Récupérer le rapport final s'il existe
    report = None
    if interview["status"] == "completed":
        try:
            report_doc = await database["reports"].find_one({"interview_id": str(oid)})
            if report_doc:
                report = {
                    "interview_id": str(oid),
                    "overall_score": report_doc.get("overall_score", 0),
                    "performance_level": report_doc.get("performance_level", "À Améliorer"),
                    "overall_feedback": report_doc.get("overall_feedback", ""),
                    "key_strengths_summary": report_doc.get("key_strengths_summary", ""),
                    "areas_to_improve": report_doc.get("areas_to_improve", ""),
                    "motivational_quote": report_doc.get("motivational_quote", ""),
                    "next_steps": report_doc.get("next_steps", []),
                    "created_at": report_doc.get("created_at"),
                }
        except Exception as e:
            print(f"Erreur récupération rapport: {e}")
            report = None

    return InterviewDetailOut(
        id=str(interview["_id"]),
        difficulty=interview["difficulty"],
        status=interview["status"],
        created_at=interview["created_at"],
        attempts=attempts_out,
        final_report=report,
    )