import { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { startInterview, getStats } from "../api/interviews";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "/api";
const DIFFICULTIES = [
  { value: "easy", label: "Facile" },
  { value: "medium", label: "Moyen" },
  { value: "hard", label: "Difficile" },
];
const COUNTS = [3, 5, 10, 15, 20];

// Styles pour les animations
const animationStyles = `
  @keyframes fadeInSlideUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  .fade-in-slide-up {
    animation: fadeInSlideUp 0.5s ease forwards;
    opacity: 0;
  }
  
  .fade-in-slide-up.section-profile {
    animation-delay: 0s;
  }
  
  .fade-in-slide-up.section-start {
    animation-delay: 0.2s;
  }
  
  .fade-in-slide-up.section-stats {
    animation-delay: 0.4s;
  }
  
  .stat-card-hover {
    transition: transform 0.2s ease;
  }
  
  .stat-card-hover:hover {
    transform: translateY(-3px);
  }
`;

// Injecter les styles d'animation
if (!document.querySelector("style[data-dashboard-animations]")) {
  const style = document.createElement("style");
  style.setAttribute("data-dashboard-animations", "true");
  style.textContent = animationStyles;
  document.head.appendChild(style);
}

// Créer un avatar avec initiales
function Avatar({ email }) {
  if (!email) return null;
  const firstname = email.split("@")[0];
  const initial = firstname.charAt(0).toUpperCase();
  return (
    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-purple-600 text-white font-bold text-lg">
      {initial}
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div className="stat-card-hover rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-center">
      <p className="text-xs text-slate-400 font-medium" style={{ fontSize: "0.9rem" }}>
        {label}
      </p>
      <p className={`mt-3 ${color} font-bold`} style={{ fontSize: "2.5rem" }}>
        {value}
      </p>
    </div>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs">
        <p className="text-slate-400">{label}</p>
        <p className="font-bold text-primary-400">{payload[0].value}%</p>
      </div>
    );
  }
  return null;
}

function DashboardPage() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [profile, setProfile] = useState(null);
  const [difficulty, setDifficulty] = useState("medium");
  const [count, setCount] = useState(5);
  const [cvFile, setCvFile] = useState(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Refs pour Intersection Observer
  const profileRef = useRef(null);
  const startRef = useRef(null);
  const statsRef = useRef(null);

  // Rediriger les admins vers le dashboard admin
  useEffect(() => {
    if (user?.role === "admin") {
      navigate("/admin", { replace: true });
    }
  }, [user?.role, navigate]);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch(`${API_BASE_URL}/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        setProfile(data);
      } catch {
        // ignore
      }
    }

    async function fetchStats() {
      try {
        const s = await getStats(token);
        setStats(s);
      } catch {
        // ignore
      } finally {
        setStatsLoading(false);
      }
    }

    // Lancer en parallèle
    fetchProfile();
    fetchStats();
  }, [token]);

  // Intersection Observer pour les animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("fade-in-slide-up");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    [profileRef.current, startRef.current, statsRef.current].forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, []);

  const handleStart = async (e) => {
    e.preventDefault();
    if (!cvFile) {
      setError("Veuillez uploader votre CV en PDF.");
      return;
    }
    setError("");
    setStarting(true);
    try {
      const data = await startInterview(token, {
        cv_file: cvFile,
        difficulty,
        count,
      });
      navigate(`/interview/${data.interview_id}`, {
        state: { questions: data.questions, difficulty },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setStarting(false);
    }
  };

  const scoreColor = (score) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 50) return "text-yellow-400";
    return "text-red-400";
  };

  // Extraire le prénom de l'email
  const getUserFirstname = () => {
    if (!profile?.email) return "";
    return profile.email.split("@")[0];
  };

  return (
    <section className="space-y-8">

      {/* MESSAGE DE BIENVENUE */}
      {profile && (
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Avatar email={profile.email} />
            <h1 className="font-semibold text-slate-100" style={{ fontSize: "2.5rem" }}>
              Bonjour, {getUserFirstname()} 👋
            </h1>
          </div>
          <p className="text-slate-400" style={{ fontSize: "1rem" }}>
            Voici ta progression
          </p>
        </div>
      )}

      {/* Profil */}
      {profile && (
        <div
          ref={profileRef}
          className="fade-in-slide-up section-profile rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
        >
          <h2 className="font-semibold text-slate-200" style={{ fontSize: "1.5rem" }}>
            Profil
          </h2>
          <dl className="mt-4 flex flex-wrap gap-8 text-slate-300" style={{ fontSize: "1rem" }}>
            <div className="flex gap-3 flex-col">
              <dt className="text-slate-400 font-medium">Email</dt>
              <dd>{profile.email}</dd>
            </div>
            <div className="flex gap-3 flex-col">
              <dt className="text-slate-400 font-medium">Rôle</dt>
              <dd>{profile.role}</dd>
            </div>
            <div className="flex gap-3 flex-col">
              <dt className="text-slate-400 font-medium">Membre depuis</dt>
              <dd>
                {new Date(profile.created_at).toLocaleDateString("fr-FR", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {/* Démarrer un entretien — EN HAUT */}
      <div
        ref={startRef}
        className="fade-in-slide-up section-start rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-5"
      >
        <div>
          <h2 className="font-semibold text-slate-100" style={{ fontSize: "1.5rem" }}>
            Démarrer un entretien
          </h2>
          <p className="mt-2 text-slate-400" style={{ fontSize: "1rem" }}>
            Upload ton CV — l'IA va générer des questions personnalisées.
          </p>
        </div>

        {error && (
          <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-red-200" style={{ fontSize: "1rem" }}>
            {error}
          </p>
        )}

        <div className="space-y-4">
          <div
            onClick={() => fileRef.current?.click()}
            className={`cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition ${
              cvFile
                ? "border-primary-500 bg-primary-500/10"
                : "border-slate-700 hover:border-slate-500"
            }`}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => setCvFile(e.target.files[0] || null)}
            />
            {cvFile ? (
              <div className="space-y-1">
                <p className="font-medium text-primary-400" style={{ fontSize: "1rem" }}>
                  ✅ {cvFile.name}
                </p>
                <p className="text-slate-400" style={{ fontSize: "1rem" }}>
                  Clique pour changer de fichier
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-slate-300" style={{ fontSize: "1rem" }}>
                  📄 Clique pour uploader ton CV
                </p>
                <p className="text-slate-500" style={{ fontSize: "1rem" }}>
                  PDF uniquement
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-primary-500"
              style={{ fontSize: "1rem" }}
            >
              {DIFFICULTIES.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>

            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-primary-500"
              style={{ fontSize: "1rem" }}
            >
              {COUNTS.map((n) => (
                <option key={n} value={n}>{n} questions</option>
              ))}
            </select>

            <button
              onClick={handleStart}
              disabled={starting || !cvFile}
              className="rounded-lg bg-primary-600 px-6 py-2 font-medium text-white shadow-lg shadow-primary-600/30 transition hover:bg-primary-500 disabled:opacity-60"
              style={{ fontSize: "1rem" }}
            >
              {starting ? "Analyse du CV en cours..." : "Démarrer →"}
            </button>
          </div>
        </div>
      </div>

      {/* Statistiques — EN BAS */}
      <div ref={statsRef} className="fade-in-slide-up section-stats space-y-4">
        {statsLoading ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-center">
            <p className="text-slate-400" style={{ fontSize: "1rem" }}>
              Chargement des statistiques...
            </p>
          </div>
        ) : stats && stats.total_sessions > 0 ? (
          <div className="space-y-4">
            <h2 className="font-semibold text-slate-200" style={{ fontSize: "1.5rem" }}>
              Statistiques
            </h2>

            <div className="grid grid-cols-3 gap-3">
              <StatCard
                label="Sessions"
                value={stats.total_sessions}
                color="text-slate-100"
              />
              <StatCard
                label="Score moyen"
                value={`${stats.average_score}%`}
                color={scoreColor(stats.average_score)}
              />
              <StatCard
                label="Meilleur score"
                value={`${stats.best_score}%`}
                color="text-emerald-400"
              />
            </div>

            {stats.sessions.length > 1 ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                <h3 className="font-medium text-slate-400 mb-4" style={{ fontSize: "1rem" }}>
                  📈 Progression des scores
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={stats.sessions} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fill: "#94a3b8" }}
                      axisLine={{ stroke: "#334155" }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 11, fill: "#94a3b8" }}
                      axisLine={{ stroke: "#334155" }}
                      tickLine={false}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <ReferenceLine y={50} stroke="#eab308" strokeDasharray="4 4" />
                    <ReferenceLine y={80} stroke="#22c55e" strokeDasharray="4 4" />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#6366f1"
                      strokeWidth={2.5}
                      dot={{ fill: "#6366f1", r: 4, strokeWidth: 0 }}
                      activeDot={{ r: 6, fill: "#818cf8" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
                <div className="mt-2 flex gap-4 text-slate-500" style={{ fontSize: "1rem" }}>
                  <span className="flex items-center gap-1">
                    <span className="inline-block w-3 h-0.5 bg-yellow-400"></span> 50% seuil moyen
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="inline-block w-3 h-0.5 bg-emerald-400"></span> 80% excellent
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-center">
                <p className="text-slate-400" style={{ fontSize: "1rem" }}>
                  Complète au moins 2 sessions pour voir ta progression 📈
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-center">
            <p className="text-slate-400" style={{ fontSize: "1rem" }}>
              Complète ta première session pour voir tes statistiques 🎯
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <p className="text-slate-500" style={{ fontSize: "1rem" }}>
          Consulte ton historique pour voir tes sessions passées.
        </p>
        <Link to="/history" className="text-primary-400 hover:text-primary-300" style={{ fontSize: "1rem" }}>
          Voir historique →
        </Link>
      </div>

    </section>
  );
}

export default DashboardPage;