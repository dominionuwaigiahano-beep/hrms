import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "../supabase";
import Lightbox from "../components/Lightbox";

function formatNaira(amount) {
  if (amount == null) return "Price on enquiry";
  return `₦${Number(amount).toLocaleString("en-NG")}`;
}

export default function PropertyDetails() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      const { data, error } = await supabase.from("properties").select("*").eq("id", id).single();
      if (active) {
        if (error) console.error(error);
        setProperty(data || null);
        setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [id]);

  async function submitEnquiry(e) {
    e.preventDefault();
    setSending(true);
    const { error } = await supabase.from("enquiries").insert({
      property_id: id,
      property_title: property.title,
      agent_id: property.agent_id || null,
      ...form,
    });
    if (error) {
      console.error(error);
      alert("Could not send your enquiry right now. Please try again.");
    } else {
      setSent(true);
      setForm({ name: "", phone: "", message: "" });
    }
    setSending(false);
  }

  if (loading) {
    return <p className="max-w-6xl mx-auto px-8 py-16 font-mono text-sm text-[var(--forest)]/50">Loading property…</p>;
  }

  if (!property) {
    return (
      <div className="max-w-6xl mx-auto px-8 py-16 text-center">
        <p className="font-display text-2xl text-[var(--forest)]">Property not found</p>
        <Link to="/" className="font-mono text-sm text-[var(--laterite)] underline mt-2 inline-block">
          Back to listings
        </Link>
      </div>
    );
  }

  const images = property.images || [];

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10">
      <Link to="/" className="font-mono text-xs uppercase tracking-wider text-[var(--forest)]/50 hover:text-[var(--laterite)]">
        ← Back to listings
      </Link>

      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-8 mt-4">
        <div>
          {/* Main image */}
          <div
            className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[var(--sand-dark)] cursor-zoom-in group"
            onClick={() => images.length && setLightboxIndex(activeIndex)}
          >
            {images.length > 0 ? (
              <img src={images[activeIndex].url} alt={property.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-mono text-sm text-[var(--forest)]/40">
                No photos uploaded yet
              </div>
            )}
            {images.length > 0 && (
              <span className="absolute bottom-3 right-3 bg-black/60 text-[var(--paper)] font-mono text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                Click to enlarge · {activeIndex + 1}/{images.length}
              </span>
            )}
          </div>

          {/* Thumbnail rail */}
          {images.length > 1 && (
            <div className="thumb-rail flex gap-2 overflow-x-auto mt-3">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveIndex(i)}
                  className={`flex-shrink-0 w-20 h-16 rounded-md overflow-hidden border-2 transition-colors ${
                    i === activeIndex ? "border-[var(--laterite)]" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <h1 className="font-display text-3xl font-semibold text-[var(--forest)] mt-8">{property.title}</h1>
          <p className="text-[var(--ink)]/60 mt-1">{property.location}</p>

          <div className="flex flex-wrap gap-4 mt-4 font-mono text-sm text-[var(--forest)]/80">
            <span>{property.bedrooms ?? "–"} bed</span>
            <span>·</span>
            <span>{property.bathrooms ?? "–"} bath</span>
            <span>·</span>
            <span>{property.type || "Rental"}</span>
          </div>

          <p className="mt-6 text-[var(--ink)]/80 leading-relaxed whitespace-pre-line">
            {property.description || "No description provided yet."}
          </p>
        </div>

        <aside className="lg:sticky lg:top-24 h-fit">
          <div className="bg-[var(--paper)] border border-[var(--forest)]/10 rounded-xl p-6">
            <p className="font-mono text-2xl font-semibold text-[var(--laterite)]">
              {formatNaira(property.price)}
              <span className="text-sm text-[var(--ink)]/40">/yr</span>
            </p>
            {property.agent_name && (
              <p className="text-sm text-[var(--ink)]/60 mt-1">Listed by {property.agent_name}</p>
            )}

            <hr className="my-5 border-[var(--forest)]/10" />

            {sent ? (
              <div className="text-center py-4">
                <p className="font-display text-lg text-[var(--forest)]">Enquiry sent</p>
                <p className="text-sm text-[var(--ink)]/60 mt-1">The agent will reach out to you directly.</p>
              </div>
            ) : (
              <form onSubmit={submitEnquiry} className="space-y-3">
                <p className="font-mono text-xs uppercase tracking-wider text-[var(--forest)]/60">Ask about this property</p>
                <input
                  required
                  placeholder="Your name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-[var(--forest)]/15 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[var(--laterite)]"
                />
                <input
                  required
                  placeholder="Phone number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full border border-[var(--forest)]/15 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[var(--laterite)]"
                />
                <textarea
                  required
                  placeholder="I'd like to know more about…"
                  rows={3}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full border border-[var(--forest)]/15 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[var(--laterite)] resize-none"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full bg-[var(--laterite)] text-[var(--paper)] rounded-lg py-2.5 text-sm font-medium hover:bg-[var(--laterite-dark)] transition-colors disabled:opacity-50"
                >
                  {sending ? "Sending…" : "Send enquiry"}
                </button>
              </form>
            )}
          </div>
        </aside>
      </div>

      {lightboxIndex != null && (
        <Lightbox
          images={images}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={(i) => { setLightboxIndex(i); setActiveIndex(i); }}
        />
      )}
    </div>
  );
}
