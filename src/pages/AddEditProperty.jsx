import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "../supabase";
import { useAuth } from "../context/AuthContext";
import ImageUploader from "../components/ImageUploader";

const EMPTY = {
  title: "",
  location: "",
  type: "Rental",
  price: "",
  bedrooms: "",
  bathrooms: "",
  description: "",
  images: [],
};

export default function AddEditProperty() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { agent } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const folderId = id || `draft-${Date.now()}`;

  useEffect(() => {
    if (!isEdit) return;
    supabase
      .from("properties")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data }) => {
        if (data) setForm({ ...EMPTY, ...data });
        setLoading(false);
      });
  }, [id, isEdit]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: form.title,
      location: form.location,
      type: form.type,
      description: form.description,
      images: form.images,
      price: form.price ? Number(form.price) : null,
      bedrooms: form.bedrooms ? Number(form.bedrooms) : null,
      bathrooms: form.bathrooms ? Number(form.bathrooms) : null,
      agent_id: agent.id,
      agent_name: agent.email,
    };

    const { error } = isEdit
      ? await supabase.from("properties").update(payload).eq("id", id)
      : await supabase.from("properties").insert(payload);

    if (error) {
      console.error(error);
      alert("Could not save this property. Please try again.");
      setSaving(false);
      return;
    }
    navigate("/dashboard");
  }

  if (loading) return <p className="max-w-3xl mx-auto px-8 py-16 font-mono text-sm text-[var(--forest)]/50">Loading…</p>;

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-10">
      <p className="font-mono text-xs uppercase tracking-widest text-[var(--laterite)]">
        {isEdit ? "Edit listing" : "New listing"}
      </p>
      <h1 className="font-display text-3xl font-semibold text-[var(--forest)] mb-8">
        {isEdit ? "Update property details" : "List a new property"}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section>
          <label className="font-mono text-xs uppercase tracking-wider text-[var(--forest)]/60">Photos</label>
          <div className="mt-2">
            <ImageUploader
              images={form.images}
              onChange={(images) => setForm({ ...form, images })}
              folderId={folderId}
              agentId={agent.id}
            />
          </div>
        </section>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--forest)]/60">Title</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. 3-Bedroom Duplex, GRA Phase 2"
              className="w-full mt-1 border border-[var(--forest)]/15 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[var(--laterite)]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--forest)]/60">Location</label>
            <input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. GRA, Benin City"
              className="w-full mt-1 border border-[var(--forest)]/15 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[var(--laterite)]"
            />
          </div>
          <div>
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--forest)]/60">Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full mt-1 border border-[var(--forest)]/15 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[var(--laterite)]"
            >
              <option>Rental</option>
              <option>Self-Contain</option>
              <option>Flat</option>
              <option>Duplex</option>
              <option>Office</option>
            </select>
          </div>
          <div>
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--forest)]/60">Price (₦/year)</label>
            <input
              type="number"
              min="0"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="w-full mt-1 border border-[var(--forest)]/15 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[var(--laterite)]"
            />
          </div>
          <div>
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--forest)]/60">Bedrooms</label>
            <input
              type="number"
              min="0"
              value={form.bedrooms}
              onChange={(e) => setForm({ ...form, bedrooms: e.target.value })}
              className="w-full mt-1 border border-[var(--forest)]/15 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[var(--laterite)]"
            />
          </div>
          <div>
            <label className="font-mono text-xs uppercase tracking-wider text-[var(--forest)]/60">Bathrooms</label>
            <input
              type="number"
              min="0"
              value={form.bathrooms}
              onChange={(e) => setForm({ ...form, bathrooms: e.target.value })}
              className="w-full mt-1 border border-[var(--forest)]/15 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[var(--laterite)]"
            />
          </div>
        </div>

        <div>
          <label className="font-mono text-xs uppercase tracking-wider text-[var(--forest)]/60">Description</label>
          <textarea
            rows={5}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe the property, nearby landmarks, water/power supply, and any special terms…"
            className="w-full mt-1 border border-[var(--forest)]/15 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[var(--laterite)] resize-none"
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="bg-[var(--forest)] text-[var(--paper)] rounded-full px-6 py-2.5 text-sm font-medium hover:bg-[var(--forest-light)] transition-colors disabled:opacity-50"
          >
            {saving ? "Saving…" : isEdit ? "Save changes" : "Publish listing"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="text-sm font-mono text-[var(--forest)]/60 hover:text-[var(--laterite)] px-4"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
