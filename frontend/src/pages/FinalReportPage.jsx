import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getReport } from "../api/interviews";

export default function FinalReportPage() {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchReport() {
      try {
        const data = await getReport(token, id);
        setReport(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchReport();
  }, [id, token]);

  const getScoreColor = (score) => {
    if (score >= 80) return "from-emerald-600 to-emerald-500";
    if (score >= 60) return "from-blue-600 to-blue-500";
    if (score >= 40) return "from-yellow-600 to-yellow-500";
    return "from-red-600 to-red-500";
  };

  const getPerformanceEmoji = (level) => {
    switch (level) {
      case "Excellent":
        return "🌟";
      case "Très Bon":
        return "⭐";
      case "Bon":
        return "👍";
      default:
        return "💪";
    }
  };

  if (loading) {
    return (
      <section className="mx-auto max-w-3xl py-12">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-2 border-slate-400 border-t-primary-600 mx-auto mb-4"></div>
            <p className="text-slate-400">Génération de votre rapport...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mx-auto max-w-3xl py-12">
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-6 py-8 text-center">
          <p className="text-red-200 mb-4">{error}</p>
          <Link to="/dashboard" className="text-primary-400 hover:text-primary-300">
            Retour au dashboard
          </Link>
        </div>
      </section>
    );
  }

  if (!report) {
    return (
      <section className="mx-auto max-w-3xl py-12">
        <p className="text-slate-400">Rapport introuvable</p>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl space-y-6 py-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Votre Résumé d'Entretien</h1>
        <p className="text-slate-400">Session du {new Date(report.created_at).toLocaleDateString('fr-FR')}</p>
      </div>

      {/* Score Principal */}
      <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${getScoreColor(report.overall_score)} p-8 text-white shadow-2xl`}>
        <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-20 bg-white"></div>
        <div className="relative z-10 text-center space-y-4">
          <div className="text-6xl font-bold">{report.overall_score}%</div>
          <div className="text-xl font-semibold flex items-center justify-center gap-2">
            <span>{getPerformanceEmoji(report.performance_level)}</span>
            <span>{report.performance_level}</span>
          </div>
        </div>
      </div>

      {/* Feedback Général */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="text-lg font-semibold text-slate-100 mb-3">Vue d'ensemble</h2>
        <p className="text-slate-300 leading-relaxed">
          {report.overall_feedback}
        </p>
      </div>

      {/* Citation Motivante */}
      <div className="rounded-2xl border border-primary-500/30 bg-gradient-to-r from-primary-500/10 to-transparent p-6">
        <div className="flex items-start gap-4">
          <span className="text-3xl">✨</span>
          <div>
            <p className="text-sm text-slate-400 mb-2">Pensée du jour</p>
            <blockquote className="text-lg italic text-slate-200">
              {report.motivational_quote}
            </blockquote>
          </div>
        </div>
      </div>

      {/* Grille 2 colonnes : Forces et Amélioration */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Points Forts */}
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-emerald-400 mb-4">
            <span>✅</span> Vos Points Forts
          </h3>
          <div className="space-y-3">
            {report.key_strengths_summary.split('\n').map((line, i) => (
              line.trim() && (
                <p key={i} className="text-slate-300 text-sm leading-relaxed">
                  {line}
                </p>
              )
            ))}
          </div>
          {report.key_strengths_summary.split('\n').filter(l => l.trim()).length === 0 && (
            <p className="text-slate-400 text-sm">{report.key_strengths_summary}</p>
          )}
        </div>

        {/* À Améliorer */}
        <div className="rounded-2xl border border-yellow-500/30 bg-yellow-500/5 p-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-yellow-400 mb-4">
            <span>⚠️</span> Domaines à Améliorer
          </h3>
          <div className="space-y-3">
            {report.areas_to_improve.split('\n').map((line, i) => (
              line.trim() && (
                <p key={i} className="text-slate-300 text-sm leading-relaxed">
                  {line}
                </p>
              )
            ))}
          </div>
          {report.areas_to_improve.split('\n').filter(l => l.trim()).length === 0 && (
            <p className="text-slate-400 text-sm">{report.areas_to_improve}</p>
          )}
        </div>
      </div>

      {/* Prochaines Étapes */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-primary-400 mb-4">
          <span>🎯</span> Prochaines étapes
        </h3>
        <ol className="space-y-3">
          {report.next_steps && report.next_steps.map((step, i) => (
            <li key={i} className="flex gap-3 text-slate-300">
              <span className="font-bold text-primary-400 min-w-6">{i + 1}.</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Boutons d'Actions */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
        <button
          onClick={() => navigate("/history")}
          className="rounded-lg border border-slate-700 px-6 py-3 text-slate-300 transition hover:bg-slate-800"
        >
          Voir l'historique complet
        </button>
        <button
          onClick={() => window.print()}
          className="rounded-lg bg-primary-600 px-6 py-3 text-white transition hover:bg-primary-500"
        >
          📥 Télécharger le rapport
        </button>
        <button
          onClick={() => navigate("/dashboard")}
          className="rounded-lg bg-emerald-600 px-6 py-3 text-white transition hover:bg-emerald-500"
        >
          Nouvelle session →
        </button>
      </div>
    </section>
  );
}
