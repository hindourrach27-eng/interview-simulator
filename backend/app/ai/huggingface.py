import asyncio
import json
import requests
from ..config import settings

HF_API_URL = "https://router.huggingface.co/novita/v3/openai/chat/completions"
HF_MODEL = "meta-llama/llama-3.1-8b-instruct"


def call_hf(prompt: str) -> str:
    headers = {
        "Authorization": f"Bearer {settings.hf_api_key}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": HF_MODEL,
        "messages": [
            {"role": "user", "content": prompt}
        ],
        "max_tokens": 1000,
    }
    response = requests.post(HF_API_URL, headers=headers, json=payload)
    if response.status_code != 200:
        raise Exception(f"HuggingFace API error: {response.text}")
    data = response.json()
    return data["choices"][0]["message"]["content"]


def extract_json(text: str, is_list: bool = False) -> str:
    try:
        if is_list:
            start = text.index("[")
            end = text.rindex("]") + 1
        else:
            start = text.index("{")
            end = text.rindex("}") + 1
        return text[start:end]
    except ValueError:
        return ""


async def generate_questions_from_cv(cv_text: str, count: int = 5, difficulty: str = "medium") -> list[dict]:
    prompt = f"""Tu es un expert RH et technique.

Génère exactement {count} questions d'entretien de niveau {difficulty} basées UNIQUEMENT sur les compétences et expériences de ce CV.

CV :
{cv_text[:3000]}

Règles IMPORTANTES :
- Questions en FRANÇAIS uniquement
- Niveau de difficulté imposé : {difficulty}
- TOUTES les questions doivent avoir "difficulty": "{difficulty}" sans exception
- Mélange questions techniques et comportementales
- Questions basées strictement sur le contenu du CV
- Retourne UNIQUEMENT du JSON valide, rien d'autre, pas de texte avant ni après

Format JSON attendu :
[
  {{
    "text": "question ici",
    "category": "catégorie (ex: Python, DevOps, RH...)",
    "difficulty": "{difficulty}"
  }}
]"""

    loop = asyncio.get_event_loop()
    text = await loop.run_in_executor(None, call_hf, prompt)

    json_text = extract_json(text, is_list=True)
    if not json_text:
        return [
            {
                "text": "Décrivez votre principale expérience technique.",
                "category": "Général",
                "difficulty": difficulty,
            }
        ]
    try:
        questions = json.loads(json_text)
        # Force la difficulté sur toutes les questions
        for q in questions:
            q["difficulty"] = difficulty
        return questions
    except Exception:
        return [
            {
                "text": "Décrivez votre principale expérience technique.",
                "category": "Général",
                "difficulty": difficulty,
            }
        ]


async def analyze_answer(
    question: str,
    answer: str,
    category: str,
    difficulty: str,
) -> dict:
    prompt = f"""Tu es un expert interviewer technique. Évalue cette réponse d'entretien.

Question : {question}
Catégorie : {category}
Difficulté : {difficulty}
Réponse du candidat : {answer}

Retourne UNIQUEMENT du JSON valide, rien d'autre, pas de texte avant ni après :
{{
  "score": <entier entre 0 et 100>,
  "mastery_level": "<Débutant|Intermédiaire|Avancé|Expert>",
  "strengths": ["point fort 1", "point fort 2"],
  "improvements": ["amélioration 1", "amélioration 2"],
  "recommended_answer": "Réponse modèle complète ici en français"
}}"""

    loop = asyncio.get_event_loop()
    text = await loop.run_in_executor(None, call_hf, prompt)

    json_text = extract_json(text, is_list=False)
    if not json_text:
        return {
            "score": 50,
            "mastery_level": "Intermédiaire",
            "strengths": ["Réponse fournie"],
            "improvements": ["Ajouter plus de détails techniques"],
            "recommended_answer": "Une réponse complète devrait inclure des détails techniques et des exemples concrets.",
        }
    try:
        return json.loads(json_text)
    except Exception:
        return {
            "score": 50,
            "mastery_level": "Intermédiaire",
            "strengths": ["Réponse fournie"],
            "improvements": ["Ajouter plus de détails techniques"],
            "recommended_answer": "Une réponse complète devrait inclure des détails techniques et des exemples concrets.",
        }


async def generate_interview_report(
    avg_score: int,
    all_strengths: list[str],
    all_improvements: list[str],
    difficulty: str,
) -> dict:
    """Génère un rapport final personnalisé avec synthèse et citations motivantes"""
    prompt = f"""Tu es un coach en recrutement expérimenté. Génère un rapport motivant pour ce candidat.

Score final : {avg_score}/100
Niveau : {difficulty}
Points forts identifiés : {', '.join(set(all_strengths))}
Domaines à améliorer : {', '.join(set(all_improvements))}

Retourne UNIQUEMENT du JSON valide, rien d'autre :
{{
  "overall_feedback": "Paragraphe synthétique (2-3 phrases) sur la performance globale",
  "key_strengths_summary": "Résumé des forces principales (2-3 phrases)",
  "areas_to_improve": "Résumé des domaines à améliorer (2-3 phrases)",
  "motivational_quote": "Citation inspirante pertinente au contexte",
  "next_steps": ["Action 1 pour progresser", "Action 2", "Action 3"],
  "performance_level": "<Excellent|Très Bon|Bon|À Améliorer>"
}}"""

    loop = asyncio.get_event_loop()
    text = await loop.run_in_executor(None, call_hf, prompt)

    json_text = extract_json(text, is_list=False)
    if not json_text:
        return {
            "overall_feedback": "Vous avez montré une bonne participation durant cet entretien.",
            "key_strengths_summary": "Vous avez démontré de bonnes compétences communicationnelles.",
            "areas_to_improve": "Continuez à développer vos compétences techniques.",
            "motivational_quote": "\"La progression vient de la pratique régulière.\" - Confucius",
            "next_steps": ["Pratiquez régulièrement", "Approfondissez vos connaissances", "Demandez du feedback"],
            "performance_level": "Bon",
        }
    try:
        return json.loads(json_text)
    except Exception:
        return {
            "overall_feedback": "Vous avez montré une bonne participation durant cet entretien.",
            "key_strengths_summary": "Vous avez démontré de bonnes compétences communicationnelles.",
            "areas_to_improve": "Continuez à développer vos compétences techniques.",
            "motivational_quote": "\"La progression vient de la pratique régulière.\" - Confucius",
            "next_steps": ["Pratiquez régulièrement", "Approfondissez vos connaissances", "Demandez du feedback"],
            "performance_level": "Bon",
        }