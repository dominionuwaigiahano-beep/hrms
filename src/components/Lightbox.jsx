import { useEffect, useCallback, useState } from "react";

export default function Lightbox({ images, index, onClose, onNavigate }) {
  const [zoomed, setZoomed] = useState(false);

  const goNext = useCallback(() => {
    setZoomed(false);
    onNavigate((index + 1) % images.length);
  }, [index, images.length, onNavigate]);

  const goPrev = useCallback(() => {
    setZoomed(false);
    onNavigate((index - 1 + images.length) % images.length);
  }, [index, images.length, onNavigate]);

  useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    }
    window.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [goNext, goPrev, onClose]);

  if (index == null || !images?.length) return null;
  const current = images[index];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/95 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Property photo viewer"
    >
      <div className="flex items-center justify-between px-5 py-4 text-[var(--paper)]">
        <span className="font-mono text-xs opacity-70">
          {index + 1} / {images.length}
        </span>
        <button
          onClick={onClose}
          className="font-mono text-xs uppercase tracking-wider border border-[var(--paper)]/30 rounded-full px-3 py-1.5 hover:bg-[var(--paper)]/10 transition-colors"
        >
          Close ✕
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center relative px-4 sm:px-16 pb-4 min-h-0">
        <button
          onClick={goPrev}
          aria-label="Previous photo"
          className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 w-11 h-11 items-center justify-center rounded-full bg-[var(--paper)]/10 text-[var(--paper)] hover:bg-[var(--paper)]/20 transition-colors"
        >
          ‹
        </button>

        <img
          src={current.url}
          alt={current.caption || `Property photo ${index + 1}`}
          onClick={() => setZoomed((z) => !z)}
          className={`max-h-full max-w-full rounded-md transition-transform duration-300 cursor-zoom-in ${
            zoomed ? "scale-150 cursor-zoom-out" : "scale-100"
          }`}
        />

        <button
          onClick={goNext}
          aria-label="Next photo"
          className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 items-center justify-center rounded-full bg-[var(--paper)]/10 text-[var(--paper)] hover:bg-[var(--paper)]/20 transition-colors"
        >
          ›
        </button>
      </div>

      <div className="thumb-rail flex gap-2 overflow-x-auto px-5 pb-5">
        {images.map((img, i) => (
          <button
            key={i}
            onClick={() => { setZoomed(false); onNavigate(i); }}
            className={`flex-shrink-0 w-16 h-12 rounded overflow-hidden border-2 transition-colors ${
              i === index ? "border-[var(--laterite)]" : "border-transparent opacity-60 hover:opacity-100"
            }`}
          >
            <img src={img.url} alt="" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
