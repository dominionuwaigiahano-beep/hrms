import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { agent, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="font-mono text-sm text-[var(--forest)]/60">Checking credentials…</p>
      </div>
    );
  }

  if (!agent) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
