import { useEffect, useMemo, useState } from "react";
import { supabase } from "../supabase";
import PropertyCard from "../components/PropertyCard";
import Filmstrip from "../components/Filmstrip";

export default function Home() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("All");

  useEffect(() => {
    let active = true;

    async function load() {
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .order("created_at", { ascending: false });
      if (active) {
        if (error) console.error(error);
        setProperties(data || []);
        setLoading(false);
      }
    }
    load();

    // Live updates: refetch whenever any property row changes.
    const channel = supabase
      .channel("properties-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "properties" }, load)
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const filtered = useMemo(() => {
    return properties.filter((p) => {
      const matchesSearch =
        !search ||
        p.title?.toLowerCase().includes(search.toLowerCase()) ||
        p.location?.toLowerCase().includes(search.toLowerCase());
      const matchesType = type === "All" || p.type === type;
      return matchesSearch && matchesType;
    });
  }, [properties, search, type]);

  const coverImages = properties.map((p) => p.images?.[0]?.url).filter(Boolean);

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10">
      <section className="grid md:grid-cols-[1.1fr_1fr] gap-8 items-center mb-12">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--laterite)] mb-3">
            Case study — Benin City, Edo State
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--forest)] leading-[1.05]">
            See the house before you step inside.
          </h1>
          <p className="mt-4 text-[var(--ink)]/70 max-w-md">
            Browse verified rental listings with real photos, ask an agent a question, and only visit
            the properties worth your time.
          </p>
        </div>
        <Filmstrip images={coverImages} />
      </section>

      <section className="flex flex-col sm:flex-row gap-3 mb-8">
        <input
          type="text"
          placeholder="Search by title or area (e.g. GRA, Ugbowo)…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-[var(--paper)] border border-[var(--forest)]/15 rounded-full px-5 py-3 text-sm focus:border-[var(--laterite)] outline-none"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="bg-[var(--paper)] border border-[var(--forest)]/15 rounded-full px-5 py-3 text-sm font-mono"
        >
          <option>All</option>
          <option>Rental</option>
          <option>Self-Contain</option>
          <option>Flat</option>
          <option>Duplex</option>
          <option>Office</option>
        </select>
      </section>

      {loading ? (
        <p className="font-mono text-sm text-[var(--forest)]/50">Loading listings…</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-[var(--forest)]/20 rounded-xl">
          <p className="font-display text-xl text-[var(--forest)]">No properties match yet</p>
          <p className="text-sm text-[var(--ink)]/60 mt-1">Try a different search term, or check back soon — agents add listings regularly.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      )}
    </div>
  );
}
