import { Navigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const progressData = [
  { session: "S1", score: 22 },
  { session: "S2", score: 35 },
  { session: "S3", score: 48 },
  { session: "S4", score: 55 },
  { session: "S5", score: 67 },
  { session: "S6", score: 78 },
  { session: "S7", score: 85 },
];

function HomePage() {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return (
    <div
      className="min-h-screen text-white overflow-x-hidden relative"
      style={{ fontFamily: "'Inter', sans-serif", background: "#020617" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');

        .glow-blue { box-shadow: 0 0 30px rgba(59,130,246,0.4), 0 0 60px rgba(59,130,246,0.15); }
        .glow-text { text-shadow: 0 0 40px rgba(96,165,250,0.6); }
        .glass { background: rgba(255,255,255,0.04); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,0.08); }
        .glass-hover { transition: all 0.3s ease; }
        .glass-hover:hover { background: rgba(59,130,246,0.08); border-color: rgba(59,130,246,0.3); transform: translateY(-4px) scale(1.01); box-shadow: 0 20px 40px rgba(59,130,246,0.18); }
        .img-glow { filter: drop-shadow(0 0 20px rgba(59,130,246,0.4)); transition: filter 0.4s ease, transform 0.4s ease; }
        .img-glow:hover { filter: drop-shadow(0 0 40px rgba(96,165,250,0.7)); transform: scale(1.02); }
        .btn-primary { background: linear-gradient(135deg, #2563eb, #1d4ed8); box-shadow: 0 0 20px rgba(37,99,235,0.5); transition: all 0.3s ease; }
        .btn-primary:hover { box-shadow: 0 0 35px rgba(59,130,246,0.7); transform: translateY(-2px); }
        .btn-ghost { border: 1px solid rgba(148,163,184,0.3); transition: all 0.3s ease; }
        .btn-ghost:hover { border-color: rgba(96,165,250,0.6); background: rgba(59,130,246,0.08); }
        .grid-bg { background-image: linear-gradient(rgba(59,130,246,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.05) 1px, transparent 1px); background-size: 60px 60px; }
        .hero-gradient { background: radial-gradient(ellipse 80% 60% at 60% 40%, rgba(37,99,235,0.12) 0%, transparent 70%); }
        .section-gradient { background: radial-gradient(ellipse 60% 50% at 50% 50%, rgba(29,78,216,0.08) 0%, transparent 70%); }
        .badge { background: rgba(37,99,235,0.15); border: 1px solid rgba(59,130,246,0.3); }
        @keyframes gradientShift { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
        @keyframes pulse-glow { 0%,100%{opacity:0.6} 50%{opacity:1} }
        @keyframes fadeInUp { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
        .hero-animated-bg { background: linear-gradient(120deg, #020617, #0b1120, #020617, #0f172a); background-size: 280% 280%; animation: gradientShift 22s ease infinite; }
        .float { animation: float 5s ease-in-out infinite; }
        .pulse-glow { animation: pulse-glow 3s ease-in-out infinite; }
        .fade-in { animation: fadeInUp 0.8s ease forwards; }
        .fade-in-delay-2 { animation: fadeInUp 0.8s ease 0.3s forwards; opacity:0; }
        .neon-border { border: 1px solid rgba(59,130,246,0.4); box-shadow: inset 0 0 20px rgba(59,130,246,0.05), 0 0 20px rgba(59,130,246,0.1); }
      `}</style>

      {/* ═══════════════ HERO ═══════════════ */}
      <section className="relative min-h-screen flex items-center overflow-hidden grid-bg hero-animated-bg" style={{ background: "transparent" }}>
        <div className="hero-gradient absolute inset-0 pointer-events-none" />
        <div className="absolute top-20 right-1/4 w-72 h-72 rounded-full pointer-events-none pulse-glow"
          style={{ background: "radial-gradient(circle, rgba(37,99,235,0.15) 0%, transparent 70%)" }} />
        <div className="absolute bottom-20 left-10 w-48 h-48 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(96,165,250,0.08) 0%, transparent 70%)" }} />

        <div className="relative z-10 w-full px-8 lg:px-16 xl:px-24 py-20">
          <div className="flex flex-col lg:flex-row items-center gap-12">

            <div className="flex-1 space-y-6 fade-in">
              <span className="badge inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium text-blue-300">
                <span className="w-1.5 h-1.5 bg-blue-400 rounded-full pulse-glow inline-block" />
                Propulsé par l'Intelligence Artificielle
              </span>

              <h1 className="text-5xl lg:text-6xl xl:text-7xl font-extrabold leading-tight tracking-tight">
                Prépare tes{" "}
                <span className="glow-text" style={{ color: "#60a5fa" }}>entretiens<br />techniques</span>{" "}
                avec l'IA.
              </h1>

              <p className="text-lg text-slate-400 leading-relaxed max-w-xl font-light">
                Interview Simulator te permet de simuler des entretiens techniques, recevoir un feedback intelligent et suivre ta progression en temps réel.
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <Link to="/signup" className="btn-primary rounded-xl px-8 py-3.5 text-sm font-semibold text-white">
                  Commencer gratuitement →
                </Link>
                <Link to="/login" className="btn-ghost rounded-xl px-8 py-3.5 text-sm font-semibold text-slate-300">
                  Se connecter
                </Link>
              </div>

              <div className="flex gap-10 pt-4">
                {[["1000+", "Utilisateurs"], ["98%", "Satisfaction"], ["50k+", "Sessions"]].map(([val, label]) => (
                  <div key={label}>
                    <p className="text-2xl font-bold text-blue-400">{val}</p>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-1 flex justify-center fade-in-delay-2">
              <div className="relative float w-full">
                <div className="absolute inset-0 rounded-2xl glow-blue pointer-events-none" />
                <img src="/image1.jpg" alt="IA Innovation"
                  className="img-glow rounded-2xl w-full object-cover"
                  style={{ aspectRatio: "4/3" }}
                  onError={(e) => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }}
                />
                <div className="hidden rounded-2xl w-full items-center justify-center neon-border"
                  style={{ aspectRatio: "4/3", background: "linear-gradient(135deg, rgba(37,99,235,0.15), rgba(11,15,25,0.8))" }}>
                  <div className="text-center space-y-3">
                    <div className="text-6xl">🤖</div>
                    <p className="text-blue-400 font-semibold">Intelligence Artificielle</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ FONCTIONNALITÉS ═══════════════ */}
      <section className="relative py-28 section-gradient" style={{ background: "#0d1117" }}>
        <div className="w-full px-8 lg:px-16 xl:px-24">
          <div className="flex flex-col lg:flex-row items-center gap-16">

            <div className="flex-1 flex justify-center">
              <div className="relative w-full">
                <div className="absolute -inset-4 rounded-3xl pointer-events-none pulse-glow"
                  style={{ background: "radial-gradient(ellipse, rgba(37,99,235,0.2) 0%, transparent 70%)" }} />
                <img src="/image2.jpg" alt="Intelligence Artificielle"
                  className="img-glow rounded-2xl w-full object-cover"
                  style={{ aspectRatio: "4/3" }}
                  onError={(e) => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }}
                />
                <div className="hidden rounded-2xl w-full items-center justify-center neon-border"
                  style={{ aspectRatio: "4/3", background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(11,15,25,0.9))" }}>
                  <div className="text-center space-y-3">
                    <div className="text-6xl">🧠</div>
                    <p className="text-blue-400 font-semibold">Neurones IA</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-6">
              <div className="space-y-2">
                <span className="badge inline-flex items-center px-3 py-1 rounded-full text-xs text-blue-300 font-medium">Fonctionnalités</span>
                <h2 className="text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
                  Fonctionnalités <span style={{ color: "#60a5fa" }}>clés</span>
                </h2>
              </div>

              {[
                { icon: "🎯", titre: "Simulation d'entretien", desc: "Simule des entretiens techniques réalistes générés par IA à partir de ton CV." },
                { icon: "🔍", titre: "Analyse intelligente", desc: "L'IA analyse tes réponses et te donne un feedback détaillé avec score et recommandations." },
                { icon: "📊", titre: "Suivi de progression", desc: "Visualise ton évolution grâce à des statistiques et graphiques de performance." },
              ].map((f) => (
                <div key={f.titre} className="glass glass-hover rounded-2xl p-5 flex gap-4">
                  <span className="text-2xl flex-shrink-0">{f.icon}</span>
                  <div>
                    <h3 className="font-semibold text-white text-sm">{f.titre}</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed font-light">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ COMMENT ÇA MARCHE ═══════════════ */}
      <section className="relative py-28" style={{ background: "#0b0f19" }}>
        <div className="grid-bg absolute inset-0 opacity-50 pointer-events-none" />
        <div className="relative w-full px-8 lg:px-16 xl:px-24 space-y-14">
          <div className="text-center space-y-3">
            <span className="badge inline-flex items-center px-3 py-1 rounded-full text-xs text-blue-300 font-medium">Processus</span>
            <h2 className="text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
              Comment ça <span style={{ color: "#60a5fa" }}>fonctionne</span> ?
            </h2>
            <p className="text-slate-400 text-base max-w-xl mx-auto font-light">3 étapes simples pour préparer ton entretien efficacement</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { num: "01", icon: "👤", titre: "Créer un compte", desc: "Inscris-toi gratuitement en 30 secondes et accède à toutes les fonctionnalités." },
              { num: "02", icon: "🚀", titre: "Lancer une simulation", desc: "Upload ton CV, choisis la difficulté et démarre ton entretien personnalisé." },
              { num: "03", icon: "💡", titre: "Reçois un feedback", desc: "L'IA analyse tes réponses instantanément et te guide vers l'excellence." },
            ].map((step, i) => (
              <div key={step.num} className="relative glass glass-hover rounded-2xl p-8 space-y-4 text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full text-2xl"
                  style={{ background: "rgba(37,99,235,0.15)", border: "1px solid rgba(59,130,246,0.3)" }}>
                  {step.icon}
                </div>
                <div className="absolute top-5 right-5 text-xs font-bold text-blue-400/40">{step.num}</div>
                <h3 className="font-bold text-white text-base">{step.titre}</h3>
                <p className="text-sm text-slate-400 leading-relaxed font-light">{step.desc}</p>
                {i < 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 z-10">
                    <span className="text-blue-400/40 text-xl">→</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ QUI SOMMES-NOUS ═══════════════ */}
      <section className="relative py-28" style={{ background: "#0d1117" }}>
        <div className="w-full px-8 lg:px-16 xl:px-24">
          <div className="flex flex-col lg:flex-row items-center gap-16">

            <div className="flex-1 space-y-6">
              <div className="space-y-2">
                <span className="badge inline-flex items-center px-3 py-1 rounded-full text-xs text-blue-300 font-medium">À propos</span>
                <h2 className="text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
                  Qui <span style={{ color: "#60a5fa" }}>sommes-nous</span> ?
                </h2>
              </div>
              <p className="text-base text-slate-400 leading-relaxed font-light">
                Interview Simulator est une plateforme d'entraînement aux entretiens techniques basée sur l'intelligence artificielle. Notre objectif est d'aider les étudiants et développeurs à se préparer efficacement aux entretiens techniques.
              </p>
              <p className="text-base text-slate-400 leading-relaxed font-light">
                Grâce à des modèles IA avancés, nous générons des questions personnalisées basées sur ton CV et te fournissons un feedback détaillé pour progresser rapidement.
              </p>
              <div className="grid grid-cols-2 gap-4 pt-2">
                {[["🎓", "Pour étudiants & devs"], ["🤖", "IA de pointe"], ["📈", "Progression mesurable"], ["🔒", "Données sécurisées"]].map(([icon, label]) => (
                  <div key={label} className="flex items-center gap-2 text-sm text-slate-300 font-medium">
                    <span>{icon}</span>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-1 flex justify-center">
              <div className="relative w-full">
                <div className="absolute -inset-4 rounded-3xl pointer-events-none"
                  style={{ background: "radial-gradient(ellipse, rgba(37,99,235,0.15) 0%, transparent 70%)" }} />
                <img src="/image3.jpg" alt="Architecture technologique"
                  className="img-glow rounded-2xl w-full object-cover"
                  style={{ aspectRatio: "4/3" }}
                  onError={(e) => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }}
                />
                <div className="hidden rounded-2xl w-full items-center justify-center neon-border"
                  style={{ aspectRatio: "4/3", background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(11,15,25,0.9))" }}>
                  <div className="text-center space-y-3">
                    <div className="text-6xl">⚡</div>
                    <p className="text-blue-400 font-semibold">Architecture IA</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ PROGRESSION ═══════════════ */}
      <section className="relative py-28" style={{ background: "#0b0f19" }}>
        <div className="grid-bg absolute inset-0 opacity-30 pointer-events-none" />
        <div className="relative w-full px-8 lg:px-16 xl:px-24 space-y-14">
          <div className="text-center space-y-3">
            <span className="badge inline-flex items-center px-3 py-1 rounded-full text-xs text-blue-300 font-medium">Analytics</span>
            <h2 className="text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
              Analyse ta <span style={{ color: "#60a5fa" }}>progression</span>
            </h2>
            <p className="text-slate-400 text-base max-w-xl mx-auto font-light">
              Suis tes performances session après session grâce à des graphiques et statistiques précises.
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-8 items-center">
            <div className="flex-1 glass rounded-2xl p-6 neon-border">
              <p className="text-sm text-slate-400 mb-4 font-medium">📈 Exemple de progression — Score moyen par session</p>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={progressData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="session" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#0d1117", border: "1px solid rgba(59,130,246,0.3)", borderRadius: "10px", fontSize: "13px" }} />
                  <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2.5}
                    dot={{ fill: "#3b82f6", r: 4 }} activeDot={{ r: 6, fill: "#60a5fa" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="flex-1 grid grid-cols-2 gap-4">
              {[
                { icon: "📊", label: "Graphiques détaillés", desc: "Visualise tes scores session par session" },
                { icon: "🎯", label: "Score par question", desc: "Identifie tes points faibles précisément" },
                { icon: "🧠", label: "Analyse IA", desc: "Recommandations personnalisées" },
                { icon: "🏆", label: "Meilleur score", desc: "Suivi de tes records personnels" },
              ].map((item) => (
                <div key={item.label} className="glass glass-hover rounded-xl p-5 space-y-2">
                  <span className="text-xl">{item.icon}</span>
                  <p className="text-sm font-semibold text-white">{item.label}</p>
                  <p className="text-xs text-slate-500 font-light">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ CTA FINAL ═══════════════ */}
      <section className="relative py-28 overflow-hidden" style={{ background: "#0d1117" }}>
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(37,99,235,0.15) 0%, transparent 70%)" }} />
        <div className="absolute top-0 left-0 right-0 h-px"
          style={{ background: "linear-gradient(90deg, transparent, rgba(59,130,246,0.5), transparent)" }} />

        <div className="relative w-full px-8 lg:px-16 xl:px-24 text-center space-y-8">
          <div className="space-y-4 max-w-3xl mx-auto">
            <h2 className="text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
              Prêt à réussir ton prochain{" "}
              <span className="glow-text" style={{ color: "#60a5fa" }}>entretien</span> ?
            </h2>
            <p className="text-slate-400 text-base font-light">
              Rejoins des milliers de développeurs qui se préparent avec Interview Simulator.
            </p>
          </div>

          <Link to="/signup"
            className="btn-primary inline-flex items-center gap-2 rounded-2xl px-12 py-4 text-base font-bold text-white">
            Commencer maintenant →
          </Link>

          <p className="text-xs text-slate-600 font-light">Gratuit · Sans carte de crédit · Prêt en 30 secondes</p>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px"
          style={{ background: "linear-gradient(90deg, transparent, rgba(59,130,246,0.3), transparent)" }} />
      </section>
    </div>
  );
}

export default HomePage;