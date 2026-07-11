import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase, PROPERTY_IMAGES_BUCKET } from "../supabase";
import { useAuth } from "../context/AuthContext";

function formatNaira(amount) {
  if (amount == null) return "—";
  return `₦${Number(amount).toLocaleString("en-NG")}`;
}

export default function Dashboard() {
  const { agent } = useAuth();
  const [properties, setProperties] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [tab, setTab] = useState("properties");

  useEffect(() => {
    if (!agent) return;
    loadProperties();
    loadEnquiries();
  }, [agent]);

  async function loadProperties() {
    const { data, error } = await supabase
      .from("properties")
      .select("*")
      .eq("agent_id", agent.id)
      .order("created_at", { ascending: false });
    if (error) console.error(error);
    setProperties(data || []);
  }

  async function loadEnquiries() {
    const { data, error } = await supabase
      .from("enquiries")
      .select("*")
      .eq("agent_id", agent.id)
      .order("created_at", { ascending: false });
    if (error) console.error(error);
    setEnquiries(data || []);
  }

  async function handleDelete(property) {
    if (!confirm(`Delete "${property.title}"? This cannot be undone.`)) return;
    const paths = (property.images || []).map((img) => img.path).filter(Boolean);
    if (paths.length) {
      await supabase.storage.from(PROPERTY_IMAGES_BUCKET).remove(paths);
    }
    const { error } = await supabase.from("properties").delete().eq("id", property.id);
    if (error) {
      console.error(error);
      alert("Could not delete this property.");
      return;
    }
    setProperties((prev) => prev.filter((p) => p.id !== property.id));
  }

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--laterite)]">Agent dashboard</p>
          <h1 className="font-display text-3xl font-semibold text-[var(--forest)]">{agent?.email}</h1>
        </div>
        <Link
          to="/dashboard/new"
          className="bg-[var(--laterite)] text-[var(--paper)] rounded-full px-5 py-2.5 text-sm font-medium hover:bg-[var(--laterite-dark)] transition-colors"
        >
          + Add property
        </Link>
      </div>

      <div className="flex gap-6 mt-8 border-b border-[var(--forest)]/10 font-mono text-xs uppercase tracking-wider">
        {["properties", "enquiries"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`pb-3 -mb-px border-b-2 transition-colors ${
              tab === t ? "border-[var(--laterite)] text-[var(--laterite)]" : "border-transparent text-[var(--forest)]/50"
            }`}
          >
            {t} {t === "properties" ? `(${properties.length})` : `(${enquiries.length})`}
          </button>
        ))}
      </div>

      {tab === "properties" ? (
        <div className="mt-6 space-y-3">
          {properties.length === 0 && (
            <p className="font-mono text-sm text-[var(--forest)]/50 py-10 text-center">
              You haven't listed any properties yet.
            </p>
          )}
          {properties.map((p) => (
            <div key={p.id} className="flex items-center gap-4 bg-[var(--paper)] border border-[var(--forest)]/10 rounded-xl p-3">
              <div className="w-20 h-16 rounded-lg overflow-hidden bg-[var(--sand-dark)] flex-shrink-0">
                {p.images?.[0]?.url && <img src={p.images[0].url} alt="" className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display font-semibold text-[var(--forest)] truncate">{p.title}</p>
                <p className="text-xs text-[var(--ink)]/50 truncate">{p.location}</p>
              </div>
              <span className="font-mono text-sm text-[var(--laterite)] hidden sm:block">{formatNaira(p.price)}</span>
              <span className="font-mono text-xs text-[var(--ink)]/50 hidden sm:block">{p.images?.length || 0} photos</span>
              <Link
                to={`/dashboard/edit/${p.id}`}
                className="font-mono text-xs uppercase text-[var(--forest)]/70 hover:text-[var(--laterite)] px-3 py-1.5"
              >
                Edit
              </Link>
              <button
                onClick={() => handleDelete(p)}
                className="font-mono text-xs uppercase text-[var(--laterite)] hover:text-[var(--laterite-dark)] px-3 py-1.5"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {enquiries.length === 0 && (
            <p className="font-mono text-sm text-[var(--forest)]/50 py-10 text-center">No enquiries yet.</p>
          )}
          {enquiries.map((e) => (
            <div key={e.id} className="bg-[var(--paper)] border border-[var(--forest)]/10 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <p className="font-display font-semibold text-[var(--forest)]">{e.name}</p>
                <span className="font-mono text-xs text-[var(--ink)]/40">
                  {e.created_at ? new Date(e.created_at).toLocaleDateString() : ""}
                </span>
              </div>
              <p className="text-xs text-[var(--ink)]/50 mt-0.5">
                Re: {e.property_title} · {e.phone}
              </p>
              <p className="text-sm text-[var(--ink)]/80 mt-2">{e.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
