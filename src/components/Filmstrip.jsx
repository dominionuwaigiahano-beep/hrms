// A contact-sheet style filmstrip: a literal reference to the site's
// core promise ("see the photos before you step inside"), built from
// real property cover images. Falls back to placeholder frames if
// there isn't enough listing data yet.
export default function Filmstrip({ images = [] }) {
  const frames = images.length >= 6 ? images : [...images, ...Array(6 - images.length).fill(null)];
  const track = [...frames, ...frames]; // duplicate for seamless loop

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[var(--forest)]/15 bg-[var(--forest)] py-3">
      <div className="flex gap-3 filmstrip-track w-max px-3">
        {track.map((src, i) => (
          <div
            key={i}
            className="relative w-40 h-28 flex-shrink-0 rounded-md overflow-hidden bg-[var(--forest-light)] border-2 border-[var(--sand)]/10"
          >
            {src ? (
              <img src={src} alt="" className="w-full h-full object-cover" loading="lazy" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="font-mono text-[10px] text-[var(--bronze-light)]/60">NO. {String(i + 1).padStart(2, "0")}</span>
              </div>
            )}
            <span className="absolute bottom-1 right-1 font-mono text-[9px] text-[var(--paper)]/70 bg-black/30 px-1 rounded">
              {String(i + 1).padStart(2, "0")}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
