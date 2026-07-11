import { useRef, useState } from "react";
import { supabase, PROPERTY_IMAGES_BUCKET } from "../supabase";

// images: [{ url, path }]  — path is the Storage path, kept so we can delete on removal.
// Path shape is {agentId}/{folderId}/{filename} so Storage RLS policies can verify
// ownership from the path itself (see supabase/schema.sql).
export default function ImageUploader({ images, onChange, folderId, agentId }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState([]); // [{ id, name }] — in flight

  function handleFiles(fileList) {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    files.forEach((file) => uploadFile(file));
  }

  async function uploadFile(file) {
    const id = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, "")}`;
    const path = `${agentId}/${folderId}/${id}`;

    setUploading((u) => [...u, { id, name: file.name }]);

    const { error } = await supabase.storage.from(PROPERTY_IMAGES_BUCKET).upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });

    if (error) {
      console.error("Upload failed:", error);
      alert(`Could not upload ${file.name}: ${error.message}`);
      setUploading((u) => u.filter((x) => x.id !== id));
      return;
    }

    const { data } = supabase.storage.from(PROPERTY_IMAGES_BUCKET).getPublicUrl(path);
    onChange([...images, { url: data.publicUrl, path }]);
    setUploading((u) => u.filter((x) => x.id !== id));
  }

  async function removeImage(img) {
    onChange(images.filter((i) => i.url !== img.url));
    if (img.path) {
      const { error } = await supabase.storage.from(PROPERTY_IMAGES_BUCKET).remove([img.path]);
      if (error) console.warn("Could not delete storage object:", error.message);
    }
  }

  function moveImage(from, to) {
    if (to < 0 || to >= images.length) return;
    const next = [...images];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
  }

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
          dragOver ? "border-[var(--laterite)] bg-[var(--laterite)]/5" : "border-[var(--forest)]/25 hover:border-[var(--forest)]/40"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <p className="font-mono text-sm text-[var(--forest)]/70">
          Drop photos here, or click to choose files
        </p>
        <p className="font-mono text-xs text-[var(--forest)]/40 mt-1">JPG or PNG · first photo becomes the cover image</p>
      </div>

      {uploading.length > 0 && (
        <div className="mt-3 space-y-2">
          {uploading.map((u) => (
            <div key={u.id} className="font-mono text-xs text-[var(--forest)]/60">
              <div className="flex justify-between mb-1">
                <span className="truncate max-w-[70%]">{u.name}</span>
                <span>Uploading…</span>
              </div>
              <div className="h-1.5 bg-[var(--sand-dark)] rounded-full overflow-hidden">
                <div className="h-full w-1/3 bg-[var(--laterite)] rounded-full animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-4">
          {images.map((img, i) => (
            <div key={img.url} className="relative group rounded-lg overflow-hidden border border-[var(--forest)]/10 aspect-square">
              <img src={img.url} alt="" className="w-full h-full object-cover" />
              {i === 0 && (
                <span className="absolute top-1 left-1 bg-[var(--laterite)] text-[var(--paper)] text-[9px] font-mono uppercase px-1.5 py-0.5 rounded">
                  Cover
                </span>
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                <button
                  type="button"
                  onClick={() => moveImage(i, i - 1)}
                  disabled={i === 0}
                  className="w-7 h-7 rounded-full bg-[var(--paper)]/90 text-[var(--forest)] text-xs disabled:opacity-30"
                  title="Move left"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => removeImage(img)}
                  className="w-7 h-7 rounded-full bg-[var(--laterite)] text-[var(--paper)] text-xs"
                  title="Remove"
                >
                  ✕
                </button>
                <button
                  type="button"
                  onClick={() => moveImage(i, i + 1)}
                  disabled={i === images.length - 1}
                  className="w-7 h-7 rounded-full bg-[var(--paper)]/90 text-[var(--forest)] text-xs disabled:opacity-30"
                  title="Move right"
                >
                  ›
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
