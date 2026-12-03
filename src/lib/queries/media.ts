import { requireAdmin } from "@/lib/auth";

export type MediaKind = "image" | "video" | "vector" | "other";

export type MediaAsset = {
  path: string;
  name: string;
  folder: string; // top-level folder, e.g. "projects"
  kind: MediaKind;
  mime: string;
  ext: string;
  size: number;
  createdAt: string | null;
};

const VIDEO = /\.(mp4|webm|mov)$/i;
const IMAGE = /\.(jpe?g|png|webp|avif|gif)$/i;

export function kindOf(name: string, mime: string): MediaKind {
  if (mime === "image/svg+xml" || /\.svg$/i.test(name)) return "vector";
  if (mime.startsWith("video/") || VIDEO.test(name)) return "video";
  if (mime.startsWith("image/") || IMAGE.test(name)) return "image";
  return "other";
}

const MAX_DEPTH = 4;

/** Every object in the public `media` bucket, walking sub-folders (Storage lists one level at a time). */
export async function listMedia(): Promise<MediaAsset[]> {
  const { supabase } = await requireAdmin();
  const bucket = supabase.storage.from("media");
  const out: MediaAsset[] = [];

  async function walk(prefix: string, depth: number): Promise<void> {
    const { data, error } = await bucket.list(prefix, {
      limit: 1000,
      sortBy: { column: "created_at", order: "desc" },
    });
    if (error) throw error;
    await Promise.all(
      data.map(async (entry) => {
        const path = prefix ? `${prefix}/${entry.name}` : entry.name;
        if (entry.id === null) {
          if (depth < MAX_DEPTH) await walk(path, depth + 1);
          return;
        }
        if (entry.name.startsWith(".")) return; // .emptyFolderPlaceholder
        const meta = (entry.metadata ?? {}) as { size?: number; mimetype?: string };
        const mime = meta.mimetype ?? "";
        out.push({
          path,
          name: entry.name,
          folder: prefix ? (prefix.split("/")[0] ?? "other") : "other",
          kind: kindOf(entry.name, mime),
          mime,
          ext: (entry.name.split(".").pop() ?? "").toLowerCase(),
          size: meta.size ?? 0,
          createdAt: entry.created_at ?? null,
        });
      }),
    );
  }

  await walk("", 0);
  return out.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
}
