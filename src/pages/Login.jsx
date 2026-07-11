import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const { error: authError } = await login(email, password);
    if (authError) {
      setError("Incorrect email or password. Please try again.");
    } else {
      navigate("/dashboard");
    }
    setBusy(false);
  }

  return (
    <div className="max-w-md mx-auto px-5 py-20">
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--laterite)] text-center mb-2">
        Agent access
      </p>
      <h1 className="font-display text-3xl font-semibold text-[var(--forest)] text-center">Sign in</h1>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4 bg-[var(--paper)] border border-[var(--forest)]/10 rounded-xl p-6">
        <div>
          <label className="font-mono text-xs uppercase tracking-wider text-[var(--forest)]/60">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full mt-1 border border-[var(--forest)]/15 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[var(--laterite)]"
          />
        </div>
        <div>
          <label className="font-mono text-xs uppercase tracking-wider text-[var(--forest)]/60">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full mt-1 border border-[var(--forest)]/15 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[var(--laterite)]"
          />
        </div>

        {error && <p className="text-sm text-[var(--laterite)]">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full bg-[var(--forest)] text-[var(--paper)] rounded-lg py-2.5 text-sm font-medium hover:bg-[var(--forest-light)] transition-colors disabled:opacity-50"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="text-center text-xs text-[var(--ink)]/50 mt-4">
        Agent accounts are created by the system administrator in the Supabase dashboard.
      </p>
    </div>
  );
}
