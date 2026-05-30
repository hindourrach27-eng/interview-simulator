import { Link, Route, Routes, useNavigate, useLocation } from "react-router-dom";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import DashboardPage from "./pages/DashboardPage";
import InterviewPage from "./pages/InterviewPage";
import FinalReportPage from "./pages/FinalReportPage";
import HistoryPage from "./pages/HistoryPage";
import HistoryDetailPage from "./pages/HistoryDetailPage";
import AdminPage from "./pages/AdminPage";
import ConseilsPage from "./pages/ConseilsPage";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";

function App() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isHomePage = location.pathname === "/";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">

      {/* Header — caché sur la homepage car elle a son propre header */}
      {!isHomePage && (
        <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <Link to={isAuthenticated ? "/dashboard" : "/"} className="flex items-center gap-2">
              <span className="rounded bg-primary-600 px-2 py-1 text-xs font-semibold">
                AI
              </span>
              <span className="text-lg font-bold tracking-tight">
                Interview Simulator
              </span>
            </Link>

            <nav className="flex items-center gap-4 text-sm">
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="text-slate-300 transition hover:text-white">
                    Dashboard
                  </Link>
                  {user?.role !== "admin" && (
                    <>
                      <Link to="/conseils" className="text-slate-300 transition hover:text-white">
                        Conseils
                      </Link>
                      <Link to="/history" className="text-slate-300 transition hover:text-white">
                        Historique
                      </Link>
                    </>
                  )}
                  {user?.role === "admin" && (
                    <Link to="/admin" className="text-emerald-400 transition hover:text-emerald-300 font-semibold">
                      Admin
                    </Link>
                  )}
                  <span className="hidden text-xs text-slate-400 sm:inline">
                    {user?.email}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-medium text-white shadow-lg shadow-red-600/30 transition hover:bg-red-500"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-slate-300 transition hover:text-white">
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    className="rounded-full bg-primary-600 px-4 py-1.5 text-sm font-medium text-white shadow-lg shadow-primary-600/30 transition hover:bg-primary-500"
                  >
                    Signup
                  </Link>
                </>
              )}
            </nav>
          </div>
        </header>
      )}

      {/* Main — full width pour homepage, limité pour les autres pages */}
      <main className={isHomePage ? "w-full p-0" : "mx-auto max-w-5xl px-4 py-10"}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/conseils" element={<ProtectedRoute><ConseilsPage /></ProtectedRoute>} />
          <Route
            path="/dashboard"
            element={<ProtectedRoute><DashboardPage /></ProtectedRoute>}
          />
          <Route
            path="/interview/:id"
            element={<ProtectedRoute><InterviewPage /></ProtectedRoute>}
          />
          <Route
            path="/interview/:id/report"
            element={<ProtectedRoute><FinalReportPage /></ProtectedRoute>}
          />
          <Route
            path="/history"
            element={<ProtectedRoute><HistoryPage /></ProtectedRoute>}
          />
          <Route
            path="/history/:id"
            element={<ProtectedRoute><HistoryDetailPage /></ProtectedRoute>}
          />
          <Route
            path="/admin"
            element={<ProtectedRoute><AdminPage /></ProtectedRoute>}
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;