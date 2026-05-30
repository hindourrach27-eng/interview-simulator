import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginRequest } from "../api/auth";
import { decodeJwt } from "../utils/jwt";
import { useAuth } from "../context/AuthContext";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const from = location.state?.from?.pathname || "/dashboard";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await loginRequest(email, password);
      const token = data.access_token;
      const payload = decodeJwt(token);

      // Récupérer le user depuis l'API pour avoir le rôle à jour depuis la base
      const userResponse = await fetch(
        `${import.meta.env.VITE_API_URL ?? "/api"}/users/me`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      
      if (!userResponse.ok) {
        throw new Error("Erreur lors de la récupération du profil");
      }
      
      const userFromApi = await userResponse.json();

      const user = {
        id: userFromApi.id ?? (payload?.sub ?? null),
        role: userFromApi.role ?? (payload?.role ?? "user"),
        email: userFromApi.email || email,
      };

      login(token, user);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || "Erreur lors de la connexion.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-md space-y-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Connexion</h1>
        <p className="text-sm text-slate-300">
          Connecte-toi pour accéder à ton espace d&apos;entraînement.
        </p>
      </div>

      {error && (
        <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          {error}
        </p>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-100" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none ring-primary-500/60 focus:border-primary-500 focus:ring-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1">
          <label
            className="text-sm font-medium text-slate-100"
            htmlFor="password"
          >
            Mot de passe
          </label>
          <input
            id="password"
            type="password"
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none ring-primary-500/60 focus:border-primary-500 focus:ring-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-primary-600/30 transition hover:bg-primary-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Connexion..." : "Se connecter"}
        </button>
      </form>
      <p className="text-center text-xs text-slate-400">
        Pas encore de compte ?{" "}
        <Link
          to="/signup"
          className="font-medium text-primary-400 hover:text-primary-300"
        >
          Créer un compte
        </Link>
      </p>
    </section>
  );
}

export default LoginPage;

