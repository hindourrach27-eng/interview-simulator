import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getInterviewDetail } from "../api/interviews";

function HistoryDetailPage() {
  const { id } = useParams();
  const { token } = useAuth();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchDetail() {
      try {
        const data = await getInterviewDetail(token, id);
        setInterview(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchDetail();
  }, [id, token]);

  const scoreColor = (score) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 50) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/history" className="text-xs text-slate-400 hover:text-slate-300">
          ← Historique
        </Link>
        <span className="text-slate-700">/</span>
        <span className="text-xs text-slate-400">Détails</span>
      </div>

      {loading && <p className="text-sm text-slate-400">Chargement...</p>}

      {error && (
        <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          {error}
        </p>
      )}

      {interview && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <h1 className="text-lg font-semibold text-slate-100">
              Session — {interview.difficulty}
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              {new Date(interview.created_at).toLocaleDateString("fr-FR", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
            <span className={`mt-2 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
              interview.status === "completed"
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-yellow-500/20 text-yellow-300"
            }`}>
              {interview.status === "completed" ? "Terminé" : "En cours"}
            </span>
          </div>

          <div className="space-y-4">
            {interview.attempts.length === 0 ? (
              <p className="text-sm text-slate-400">Aucune réponse soumise.</p>
            ) : (
              interview.attempts.map((a, i) => (
                <div key={a.attempt_id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
                  <p className="text-xs font-medium text-slate-400">
                    Q{i + 1}. {a.question_text}
                  </p>
                  <p className="text-sm text-slate-200">{a.answer_text}</p>

                  {/* Analyse si disponible */}
                  {a.analysis && (
                    <div className="rounded-xl border border-slate-700 bg-slate-900/40 p-3 space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-slate-300">Analyse Gemini</p>
                        <div className="flex items-center gap-2">
                          <span className={`text-lg font-bold ${scoreColor(a.analysis.score)}`}>
                            {a.analysis.score}%
                          </span>
                          <span className="text-xs text-slate-400">
                            {a.analysis.mastery_level}
                          </span>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-emerald-400 mb-1">✅ Points forts</p>
                        <ul className="space-y-0.5">
                          {a.analysis.strengths?.map((s, j) => (
                            <li key={j} className="text-xs text-slate-300">• {s}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-yellow-400 mb-1">⚠️ À améliorer</p>
                        <ul className="space-y-0.5">
                          {a.analysis.improvements?.map((imp, j) => (
                            <li key={j} className="text-xs text-slate-300">• {imp}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-primary-400 mb-1">💡 Réponse recommandée</p>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {a.analysis.recommended_answer}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default HistoryDetailPage;