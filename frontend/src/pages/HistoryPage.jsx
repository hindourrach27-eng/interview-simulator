import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getHistory, deleteInterview } from "../api/interviews";

function HistoryPage() {
  const { token } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [filter, setFilter] = useState("all"); // "all", "completed", "in_progress"

  useEffect(() => {
    fetchHistory();
  }, []);

  async function fetchHistory() {
    try {
      const data = await getHistory(token);
      setSessions(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async (id) => {
    if (!confirm("Supprimer cette session ?")) return;
    setDeletingId(id);
    try {
      await deleteInterview(token, id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  // Filtrer les sessions
  const filteredSessions = sessions.filter((s) => {
    if (filter === "completed") return s.status === "completed";
    if (filter === "in_progress") return s.status === "in_progress";
    return true;
  });

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      {/* HEADER + FILTRE */}
      <div className="flex items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-100">
            Historique
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {sessions.length} session{sessions.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* FILTRE */}
        <div className="flex gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              filter === "all"
                ? "bg-purple-600 text-white"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Tous
          </button>
          <button
            onClick={() => setFilter("completed")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              filter === "completed"
                ? "bg-purple-600 text-white"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Terminé
          </button>
          <button
            onClick={() => setFilter("in_progress")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              filter === "in_progress"
                ? "bg-purple-600 text-white"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            En cours
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          {error}
        </p>
      )}

      {loading && <p className="text-sm text-slate-400">Chargement...</p>}

      {!loading && filteredSessions.length === 0 && (
        <p className="text-sm text-slate-400">
          {sessions.length === 0 ? "Aucune session pour l'instant." : "Aucune session avec ce filtre."}
        </p>
      )}

      <div className="space-y-3">
        {filteredSessions.map((s) => (
          <div
            key={s.id}
            className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-4 hover:border-slate-700 hover:bg-slate-900/80 transition cursor-pointer group"
          >
            <Link to={`/history/${s.id}`} className="flex-1 space-y-1 hover:opacity-90 transition">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                    s.status === "completed"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-yellow-500/20 text-yellow-300"
                  }`}
                >
                  {s.status === "completed" ? "Terminé" : "En cours"}
                </span>
                <span className="text-xs text-slate-400 capitalize">{s.difficulty}</span>
                <span className="text-xs text-slate-500">· {s.question_count} questions</span>
                {s.final_score !== null && (
                  <span className="text-xs text-purple-400 font-medium">· {s.final_score}%</span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                {new Date(s.created_at).toLocaleDateString("fr-FR", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </Link>

            <div className="flex items-center gap-3 ml-4">
              <span className="text-xs text-purple-400 group-hover:text-purple-300 transition font-medium">
                Voir détails →
              </span>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  handleDelete(s.id);
                }}
                disabled={deletingId === s.id}
                className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
              >
                {deletingId === s.id ? "..." : "Supprimer"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default HistoryPage;