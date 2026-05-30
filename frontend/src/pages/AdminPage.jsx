import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { getAdminStats, getAdminUsers, deleteAdminUser } from "../api/interviews";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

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
    animation: fadeInSlideUp 0.4s ease forwards;
    opacity: 0;
  }
  
  .fade-in-slide-up.card-0 {
    animation-delay: 0s;
  }
  
  .fade-in-slide-up.card-1 {
    animation-delay: 0.1s;
  }
  
  .fade-in-slide-up.card-2 {
    animation-delay: 0.2s;
  }
  
  .fade-in-slide-up.card-3 {
    animation-delay: 0.3s;
  }
  
  .stat-card-hover {
    transition: transform 0.2s ease;
  }
  
  .stat-card-hover:hover {
    transform: translateY(-3px);
  }
`;

// Injecter les styles d'animation
if (!document.querySelector("style[data-admin-animations]")) {
  const style = document.createElement("style");
  style.setAttribute("data-admin-animations", "true");
  style.textContent = animationStyles;
  document.head.appendChild(style);
}

// Icônes SVG simples
function IconUser({ color }) {
  return (
    <svg className={`w-6 h-6 ${color}`} fill="currentColor" viewBox="0 0 20 20">
      <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
    </svg>
  );
}

function IconList({ color }) {
  return (
    <svg className={`w-6 h-6 ${color}`} fill="currentColor" viewBox="0 0 20 20">
      <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 6a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2zm0 6a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2z" />
    </svg>
  );
}

function IconChart({ color }) {
  return (
    <svg className={`w-6 h-6 ${color}`} fill="currentColor" viewBox="0 0 20 20">
      <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
    </svg>
  );
}

function IconTrophy({ color }) {
  return (
    <svg className={`w-6 h-6 ${color}`} fill="currentColor" viewBox="0 0 20 20">
      <path d="M6 4a2 2 0 012-2h4a2 2 0 012 2v2h2a2 2 0 012 2v4a2 2 0 01-2 2H2a2 2 0 01-2-2v-4a2 2 0 012-2h2V4zm2 2v2h4V6H8zm8 8H2v4h14v-4z" />
    </svg>
  );
}

// Composant pour les cartes statistiques
function StatCard({ icon: Icon, label, value, subtext, borderColor, index }) {
  return (
    <div
      className={`fade-in-slide-up card-${index} stat-card-hover rounded-lg border border-slate-800 bg-slate-900/60 p-6 pl-5 relative overflow-hidden`}
      style={{ borderLeftWidth: "4px", borderLeftColor: borderColor }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <p className="text-xs text-slate-400 font-medium" style={{ fontSize: "0.85rem" }}>
            {label}
          </p>
          <p className="text-slate-100 font-bold mt-3" style={{ fontSize: "2rem" }}>
            {value}
          </p>
          {subtext && (
            <p className="text-xs text-slate-500 mt-2">{subtext}</p>
          )}
        </div>
        <div className="text-slate-600 opacity-20">
          <Icon color="currentColor" />
        </div>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("stats"); // "stats" ou "users"
  const [deleting, setDeleting] = useState(null);

  // Refs pour Intersection Observer
  const statsCardsRef = useRef(null);

  useEffect(() => {
    if (user?.role !== "admin") {
      navigate("/dashboard");
      return;
    }

    async function fetchData() {
      try {
        const [statsData, usersData] = await Promise.all([
          getAdminStats(token),
          getAdminUsers(token),
        ]);
        setStats(statsData);
        setUsers(usersData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [token, user, navigate]);

  // Intersection Observer pour les animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const cards = entry.target.querySelectorAll(".fade-in-slide-up");
            cards.forEach((card) => {
              observer.unobserve(card);
            });
          }
        });
      },
      { threshold: 0.1 }
    );

    if (statsCardsRef.current) {
      observer.observe(statsCardsRef.current);
    }

    return () => observer.disconnect();
  }, [stats]);

  const handleDeleteUser = async (userId, email) => {
    if (confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur ${email} ? Toutes ses données seront supprimées.`)) {
      setDeleting(userId);
      try {
        await deleteAdminUser(token, userId);
        setUsers(users.filter(u => u.user_id !== userId));
      } catch (err) {
        setError(err.message);
      } finally {
        setDeleting(null);
      }
    }
  };

  if (loading) {
    return (
      <section className="mx-auto max-w-6xl py-12">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-2 border-slate-400 border-t-primary-600 mx-auto mb-4"></div>
            <p className="text-slate-400">Chargement du dashboard admin...</p>
          </div>
        </div>
      </section>
    );
  }

  if (user?.role !== "admin") {
    return (
      <section className="mx-auto max-w-4xl py-12">
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-6 py-8 text-center">
          <p className="text-red-200">Accès administrateur requis</p>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl space-y-8 py-8">
      {/* Header */}
      <div>
        <h1 className="font-bold text-slate-100 tracking-tight" style={{ fontSize: "2.2rem" }}>
          Dashboard Administrateur
        </h1>
        <p className="text-slate-400 mt-3" style={{ fontSize: "1rem" }}>
          Gestion du système
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-6 border-b border-slate-800">
        <button
          onClick={() => setActiveTab("stats")}
          className={`px-6 py-3 font-semibold transition ${
            activeTab === "stats"
              ? "border-b-2 border-purple-600 text-white bg-purple-600/10"
              : "text-slate-400 hover:text-slate-300"
          }`}
          style={{ fontSize: "1rem" }}
        >
          Statistiques
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={`px-6 py-3 font-semibold transition ${
            activeTab === "users"
              ? "border-b-2 border-purple-600 text-white bg-purple-600/10"
              : "text-slate-400 hover:text-slate-300"
          }`}
          style={{ fontSize: "1rem" }}
        >
          Gérer les utilisateurs ({users?.length || 0})
        </button>
      </div>

      {/* STATISTIQUES TAB */}
      {activeTab === "stats" && stats && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div ref={statsCardsRef} className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              icon={IconUser}
              label="Utilisateurs"
              value={stats.total_users}
              subtext={`${stats.admins} admin(s)`}
              borderColor="#7C3AED"
              index={0}
            />
            <StatCard
              icon={IconList}
              label="Sessions"
              value={stats.total_sessions}
              subtext={`${stats.total_attempts} tentatives`}
              borderColor="#2563EB"
              index={1}
            />
            <StatCard
              icon={IconChart}
              label="Score Moyen"
              value={`${stats.average_score_global}%`}
              subtext="Global"
              borderColor="#D97706"
              index={2}
            />
            <StatCard
              icon={IconTrophy}
              label="Meilleur Score"
              value={`${stats.best_score_global}%`}
              subtext="Record"
              borderColor="#059669"
              index={3}
            />
          </div>

          {/* Charts */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Répartition des scores */}
            <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-6">
              <h3 className="font-semibold text-slate-100 mb-6" style={{ fontSize: "1.1rem" }}>
                Distribution des Scores
              </h3>
              <div className="flex justify-center">
                <ResponsiveContainer width={400} height={350}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: "À améliorer (<40)", value: stats.score_distribution.needs_work, fill: "#EF4444" },
                        { name: "Bon (40-60)", value: stats.score_distribution.good, fill: "#F59E0B" },
                        { name: "Très bon (60-80)", value: stats.score_distribution.very_good, fill: "#3B82F6" },
                        { name: "Excellent (80+)", value: stats.score_distribution.excellent, fill: "#10B981" },
                      ]}
                      cx="50%"
                      cy="40%"
                      outerRadius={90}
                      dataKey="value"
                    >
                      <Cell fill="#EF4444" />
                      <Cell fill="#F59E0B" />
                      <Cell fill="#3B82F6" />
                      <Cell fill="#10B981" />
                    </Pie>
                    <Legend 
                      verticalAlign="bottom" 
                      height={36}
                      formatter={(value, entry) => (
                        <span style={{ color: "#e2e8f0", fontSize: "14px" }}>
                          {entry.payload.name}
                        </span>
                      )}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: "8px" }}
                      labelStyle={{ color: "#e2e8f0" }}
                      formatter={(value) => [value, ""]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Répartition par difficulté */}
            <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-6">
              <h3 className="font-semibold text-slate-100 mb-6" style={{ fontSize: "1.1rem" }}>
                Sessions par Difficulté
              </h3>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart
                  data={[
                    { name: "Facile", sessions: stats.difficulty_breakdown.easy },
                    { name: "Moyen", sessions: stats.difficulty_breakdown.medium },
                    { name: "Difficile", sessions: stats.difficulty_breakdown.hard },
                  ]}
                  margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="4 4" stroke="#1e293b" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    stroke="#94a3b8"
                    style={{ fontSize: "14px" }}
                  />
                  <YAxis 
                    stroke="#94a3b8"
                    style={{ fontSize: "14px" }}
                  />
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: "#1e293b", 
                      border: "1px solid #334155",
                      borderRadius: "8px"
                    }}
                    labelStyle={{ color: "#e2e8f0" }}
                    cursor={{ fill: "rgba(100, 100, 100, 0.1)" }}
                  />
                  <Bar 
                    dataKey="sessions" 
                    radius={[6, 6, 0, 0]}
                    isAnimationActive={true}
                  >
                    <Cell fill="#10B981" />
                    <Cell fill="#3B82F6" />
                    <Cell fill="#EF4444" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* UTILISATEURS TAB */}
      {activeTab === "users" && users && (
        <div className="space-y-4">
          <div className="overflow-x-auto rounded-lg border border-slate-700">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-700 bg-slate-900/30">
                <tr>
                  <th className="px-4 py-4 text-left font-medium text-slate-300">Utilisateur</th>
                  <th className="px-4 py-4 text-left font-medium text-slate-300">Sessions</th>
                  <th className="px-4 py-4 text-left font-medium text-slate-300">Score Moyen</th>
                  <th className="px-4 py-4 text-left font-medium text-slate-300">Meilleur Score</th>
                  <th className="px-4 py-4 text-left font-medium text-slate-300">Rôle</th>
                  <th className="px-4 py-4 text-left font-medium text-slate-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, index) => {
                  const avgScore = user.average_score?.toFixed(1);
                  const bestScore = user.best_score;
                  
                  // Fonction pour déterminer la couleur du score
                  const getScoreColor = (score) => {
                    if (score === null || score === undefined) return "text-slate-400";
                    const numScore = parseFloat(score);
                    if (numScore >= 70) return "text-emerald-400";
                    if (numScore >= 40) return "text-amber-400";
                    return "text-red-400";
                  };
                  
                  // Initiale de l'email
                  const initial = user.email.charAt(0).toUpperCase();
                  
                  return (
                    <tr 
                      key={user.user_id}
                      className={`border-b border-slate-700/50 transition-colors ${
                        index % 2 === 0 ? "bg-slate-900/20" : "bg-slate-900/40"
                      } hover:bg-violet-900/20`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex-shrink-0 w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center"
                            style={{ width: "32px", height: "32px", backgroundColor: "#7C3AED" }}
                          >
                            <span className="text-white font-semibold text-sm">{initial}</span>
                          </div>
                          <span className="text-slate-200">{user.email}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-300">{user.total_sessions}</td>
                      <td className="px-4 py-3">
                        <span className={`font-medium ${getScoreColor(avgScore)}`}>
                          {avgScore ? `${avgScore}%` : "—%"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`font-medium ${getScoreColor(bestScore)}`}>
                          {bestScore ? `${bestScore}%` : "—%"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {user.role === "admin" ? (
                          <span className="inline-block px-2.5 py-1 rounded-full text-xs font-medium bg-violet-500/30 text-violet-200">
                            Admin
                          </span>
                        ) : (
                          <span className="inline-block px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-300">
                            Utilisateur
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleDeleteUser(user.user_id, user.email)}
                          disabled={deleting === user.user_id}
                          className="px-2.5 py-1 rounded text-xs font-medium border border-red-500/50 text-red-400/70 hover:bg-red-500/20 hover:text-red-300 hover:border-red-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {deleting === user.user_id ? "..." : "Supprimer"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
