import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { agent, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 bg-[var(--sand)]/90 backdrop-blur border-b border-[var(--forest)]/10">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="font-display text-xl font-semibold text-[var(--forest)] tracking-tight">
          HRMS <span className="text-[var(--laterite)]">·</span> Benin City
        </Link>
        <nav className="flex items-center gap-6 font-mono text-xs uppercase tracking-wider">
          <Link to="/" className="text-[var(--forest)]/80 hover:text-[var(--laterite)] transition-colors">
            Browse
          </Link>
          {agent ? (
            <>
              <Link to="/dashboard" className="text-[var(--forest)]/80 hover:text-[var(--laterite)] transition-colors">
                Dashboard
              </Link>
              <button
                onClick={async () => { await logout(); navigate("/"); }}
                className="text-[var(--laterite)] hover:text-[var(--laterite-dark)] transition-colors"
              >
                Sign out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="bg-[var(--forest)] text-[var(--paper)] px-4 py-2 rounded-full normal-case font-body text-sm font-medium hover:bg-[var(--forest-light)] transition-colors"
            >
              Agent login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
