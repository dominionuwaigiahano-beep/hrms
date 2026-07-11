import { Link } from "react-router-dom";

function formatNaira(amount) {
  if (amount == null) return "Price on enquiry";
  return `₦${Number(amount).toLocaleString("en-NG")}`;
}

export default function PropertyCard({ property }) {
  const cover = property.images?.[0]?.url;
  const secondary = property.images?.[1]?.url;

  return (
    <Link
      to={`/property/${property.id}`}
      className="group block bg-[var(--paper)] rounded-xl overflow-hidden border border-[var(--forest)]/10 hover:border-[var(--laterite)]/40 hover:shadow-lg hover:shadow-[var(--forest)]/5 transition-all"
    >
      <div className="relative aspect-[4/3] bg-[var(--sand-dark)] overflow-hidden">
        {cover ? (
          <>
            <img
              src={cover}
              alt={property.title}
              className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-0"
              loading="lazy"
            />
            {secondary && (
              <img
                src={secondary}
                alt=""
                className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                loading="lazy"
              />
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center font-mono text-xs text-[var(--forest)]/40">
            No photos yet
          </div>
        )}
        {property.images?.length > 1 && (
          <span className="absolute top-2 right-2 bg-black/60 text-[var(--paper)] font-mono text-[10px] px-1.5 py-0.5 rounded">
            1 / {property.images.length}
          </span>
        )}
        <span className="absolute top-2 left-2 bg-[var(--laterite)] text-[var(--paper)] font-mono text-[10px] uppercase tracking-wide px-2 py-1 rounded">
          {property.type || "Rental"}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-display text-lg font-semibold text-[var(--forest)] leading-snug line-clamp-1">
          {property.title}
        </h3>
        <p className="text-sm text-[var(--ink)]/60 mt-0.5 line-clamp-1">{property.location}</p>
        <div className="flex items-center justify-between mt-3">
          <span className="font-mono text-[var(--laterite)] font-semibold">
            {formatNaira(property.price)}<span className="text-[var(--ink)]/40 text-xs">/yr</span>
          </span>
          <span className="font-mono text-xs text-[var(--ink)]/50">
            {property.bedrooms ?? "–"} bed · {property.bathrooms ?? "–"} bath
          </span>
        </div>
      </div>
    </Link>
  );
}
