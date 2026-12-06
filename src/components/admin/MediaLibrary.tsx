"use client";

import clsx from "clsx";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, useTransition } from "react";
import {
  Check,
  Copy,
  FileImage,
  FilmStrip,
  Funnel,
  GridFour,
  List,
  Trash,
  UploadSimple,
  VectorTwo,
  File as FileIcon,
} from "@phosphor-icons/react";
import { useStudioPreview } from "./StudioPreview";
import { deleteMedia } from "@/lib/actions/media";
import { formatBytes } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import type { MediaAsset, MediaKind } from "@/lib/queries/media";
import { createClient } from "@/lib/supabase/client";

const MAX_BYTES = 50 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/svg+xml,video/mp4,video/webm";
const KIND_LABEL: Record<MediaKind, string> = { image: "Images", video: "Videos", vector: "Vectors", other: "Other" };
const KIND_ICON = { image: FileImage, video: FilmStrip, vector: VectorTwo, other: FileIcon } as const;
const FOLDER_LABEL: Record<string, string> = {
  library: "Library",
  projects: "Projects",
  posts: "Blog posts",
  services: "Services",
  other: "Other",
};
const folderLabel = (f: string) => FOLDER_LABEL[f] ?? f.charAt(0).toUpperCase() + f.slice(1);

type Sort = "new" | "old" | "name" | "size";

export function MediaLibrary({ assets }: { assets: MediaAsset[] }) {
  const local = useStudioPreview();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [folder, setFolder] = useState("all");
  const [kind, setKind] = useState<MediaKind | "all">("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("new");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [copied, setCopied] = useState<string>();
  const [confirming, setConfirming] = useState<string>();
  const [pending, start] = useTransition();

  const folders = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of assets) counts.set(a.folder, (counts.get(a.folder) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [assets]);

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = assets.filter(
      (a) =>
        (folder === "all" || a.folder === folder) &&
        (kind === "all" || a.kind === kind) &&
        (!needle || a.name.toLowerCase().includes(needle) || a.path.toLowerCase().includes(needle)),
    );
    const by: Record<Sort, (a: MediaAsset, b: MediaAsset) => number> = {
      new: (a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""),
      old: (a, b) => (a.createdAt ?? "").localeCompare(b.createdAt ?? ""),
      name: (a, b) => a.name.localeCompare(b.name),
      size: (a, b) => b.size - a.size,
    };
    return [...list].sort(by[sort]);
  }, [assets, folder, kind, q, sort]);

  async function upload(files: FileList | File[]) {
    const list = Array.from(files);
    if (local || busy || !list.length) return;
    setBusy(true);
    setError(undefined);
    const failures: string[] = [];
    const storage = createClient().storage.from("media");
    for (const file of list) {
      if (!ACCEPT.split(",").includes(file.type)) {
        failures.push(`${file.name}: unsupported type`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        failures.push(`${file.name}: over 50 MB`);
        continue;
      }
      const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
      const stem =
        file.name
          .replace(/\.[^.]+$/, "")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
          .slice(0, 60) || "asset";
      const { error: err } = await storage.upload(`${folder === "all" ? "library" : folder}/${stem}-${crypto.randomUUID().slice(0, 8)}.${ext}`, file, {
        contentType: file.type,
        cacheControl: "31536000",
      });
      if (err) failures.push(`${file.name}: ${err.message}`);
    }
    setBusy(false);
    if (failures.length) setError(failures.join(" · "));
    router.refresh();
  }

  async function copy(path: string) {
    try {
      await navigator.clipboard.writeText(new URL(mediaUrl(path), window.location.origin).href);
      setCopied(path);
      setTimeout(() => setCopied((c) => (c === path ? undefined : c)), 1800);
    } catch {
      setError("Could not copy to the clipboard.");
    }
  }

  function remove(path: string) {
    start(async () => {
      if (local) return;
      try {
        await deleteMedia(path);
        setError(undefined);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not delete.");
      } finally {
        setConfirming(undefined);
      }
    });
  }

  const actions = (a: MediaAsset) => (
    <div className="flex items-center gap-[6px]">
      <button
        type="button"
        onClick={() => void copy(a.path)}
        aria-label={`Copy URL of ${a.name}`}
        className="text-ink/80 hover:text-ink grid size-[32px] cursor-pointer place-items-center rounded-[6px] hover:bg-[var(--a-soft)]"
      >
        {copied === a.path ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
      </button>
      {confirming === a.path ? (
        <button
          type="button"
          disabled={pending || local}
          onClick={() => remove(a.path)}
          className="text-magenta cursor-pointer rounded-[6px] bg-[var(--a-soft)] px-[10px] py-[6px] text-[13px] disabled:opacity-45"
        >
          {pending ? "Deleting…" : "Confirm delete"}
        </button>
      ) : (
        <button
          type="button"
          disabled={local}
          onClick={() => setConfirming(a.path)}
          aria-label={`Delete ${a.name}`}
          className="text-ink/80 hover:text-magenta grid size-[32px] cursor-pointer place-items-center rounded-[6px] hover:bg-[var(--a-soft)]"
        >
          <Trash size={18} aria-hidden />
        </button>
      )}
    </div>
  );

  const thumb = (a: MediaAsset) => {
    const Icon = KIND_ICON[a.kind];
    if (a.kind === "image" || a.kind === "vector")
      return (
        <Image
          src={mediaUrl(a.path)}
          alt=""
          fill
          sizes="(min-width:1024px) 300px, 50vw"
          unoptimized={a.kind === "vector"}
          className={a.kind === "vector" ? "object-contain p-[30px]" : "object-cover"}
        />
      );
    if (a.kind === "video")
      return <video src={`${mediaUrl(a.path)}#t=0.1`} preload="metadata" muted playsInline className="size-full object-cover" />;
    return <Icon size={40} weight="duotone" aria-hidden className="text-ink/60 absolute inset-0 m-auto" />;
  };

  return (
    <div className="flex flex-col gap-[30px]">
      <div
        className={clsx("flex flex-wrap gap-[10px] border-0", over && "ring-cyan rounded-[16px] ring-2")}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          void upload(e.dataTransfer.files);
        }}
      >
        <button
          type="button"
          onClick={() => setFolder("all")}
          aria-pressed={folder === "all"}
          className={clsx(
            "mono cursor-pointer rounded-[10px] px-[20px] py-[14px] text-[16px]",
            folder === "all" ? "bg-[var(--a-btn)]" : "hover:bg-[var(--a-soft)]",
          )}
        >
          All <span className="badge-dim ml-[8px]">{assets.length}</span>
        </button>
        {folders.map(([f, n]) => (
          <button
            key={f}
            type="button"
            onClick={() => setFolder(f)}
            aria-pressed={folder === f}
            className={clsx(
              "mono cursor-pointer rounded-[10px] px-[20px] py-[14px] text-[16px]",
              folder === f ? "bg-[var(--a-btn)]" : "hover:bg-[var(--a-soft)]",
            )}
          >
            {folderLabel(f)} <span className="badge-dim ml-[8px]">{n}</span>
          </button>
        ))}
        <span className="flex-1" />
        <input
          ref={inputRef}
          disabled={local || busy}
          type="file"
          multiple
          accept={ACCEPT}
          className="sr-only"
          tabIndex={-1}
          aria-label="Upload assets"
          onChange={(e) => {
            if (e.target.files) void upload(e.target.files);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          disabled={busy || local}
          onClick={() => inputRef.current?.click()}
          className="bg-cyan flex cursor-pointer items-center gap-[8px] rounded-[8px] px-[20px] py-[12px] text-[15px] text-white hover:bg-cyan-600 disabled:cursor-wait disabled:opacity-60"
        >
          <UploadSimple size={18} aria-hidden /> {busy ? "Uploading…" : "Upload assets"}
        </button>
      </div>

      <div className="panel flex flex-wrap items-center gap-[15px] p-[10px]">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Filter by filename</span>
          <Funnel size={18} aria-hidden className="text-ink/60 pointer-events-none absolute top-1/2 left-[15px] -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter by filename or folder…"
            className="bg-[var(--a-well)] text-ink placeholder:text-ink/55 w-full rounded-[8px] py-[12px] pr-[15px] pl-[44px] text-[16px]"
          />
        </label>
        <label>
          <span className="sr-only">Type</span>
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as MediaKind | "all")}
            className="bg-[var(--a-well)] text-ink cursor-pointer rounded-[8px] px-[14px] py-[12px] text-[15px]"
          >
            <option value="all">All types</option>
            {(Object.keys(KIND_LABEL) as MediaKind[]).map((k) => (
              <option key={k} value={k}>
                {KIND_LABEL[k]}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Sort</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="bg-[var(--a-well)] text-ink cursor-pointer rounded-[8px] px-[14px] py-[12px] text-[15px]"
          >
            <option value="new">Sort: Newest first</option>
            <option value="old">Sort: Oldest first</option>
            <option value="name">Sort: Name</option>
            <option value="size">Sort: Largest</option>
          </select>
        </label>
        <div role="group" aria-label="View" className="flex gap-[4px] rounded-[8px] bg-[var(--a-well)] p-[4px]">
          {(["grid", "list"] as const).map((v) => {
            const Icon = v === "grid" ? GridFour : List;
            return (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                aria-label={`${v} view`}
                onClick={() => setView(v)}
                className={clsx(
                  "grid size-[36px] cursor-pointer place-items-center rounded-[6px]",
                  view === v ? "bg-[var(--a-btn)]" : "hover:bg-[var(--a-soft)]",
                )}
              >
                <Icon size={20} aria-hidden />
              </button>
            );
          })}
        </div>
      </div>

      {error ? (
        <p role="alert" className="text-magenta text-[15px]">
          {error}
        </p>
      ) : null}

      {view === "grid" ? (
        <ul className="grid gap-[20px] sm:grid-cols-2 xl:grid-cols-4">
          {visible.map((a) => {
            const Icon = KIND_ICON[a.kind];
            return (
              <li key={a.path} className="panel overflow-hidden">
                <div className="relative aspect-[16/10] bg-[var(--a-well)]">
                  {thumb(a)}
                  <span className="mono bg-paper/85 absolute top-[10px] right-[10px] rounded-[6px] px-[8px] py-[3px] text-[12px]">
                    {folderLabel(a.folder)}
                  </span>
                  <span className="mono bg-paper/85 absolute bottom-[10px] left-[10px] flex items-center gap-[6px] rounded-[6px] px-[8px] py-[3px] text-[12px] uppercase">
                    <Icon size={14} aria-hidden /> {a.ext}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-[10px] p-[15px]">
                  <div className="min-w-0">
                    <p className="truncate text-[16px]" title={a.path}>
                      {a.name}
                    </p>
                    <p className="meta mt-[4px]">{formatBytes(a.size)}</p>
                  </div>
                  {actions(a)}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <ul className="panel divide-y divide-[var(--a-line)] overflow-hidden">
          {visible.map((a) => (
            <li key={a.path} className="flex items-center gap-[15px] p-[12px]">
              <div className="relative size-[56px] shrink-0 overflow-hidden rounded-[8px] bg-[var(--a-well)]">{thumb(a)}</div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[16px]" title={a.path}>
                  {a.name}
                </p>
                <p className="meta mt-[2px] truncate">
                  {folderLabel(a.folder)} · {a.ext.toUpperCase()} · {formatBytes(a.size)}
                </p>
              </div>
              {actions(a)}
            </li>
          ))}
        </ul>
      )}

      {visible.length === 0 ? (
        <p className="text-ink/70 text-[17px]">
          {assets.length === 0 ? "No assets yet. Upload your first file." : "No assets match these filters."}
        </p>
      ) : null}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={local || busy}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); void upload(e.dataTransfer.files); }}
        className="panel flex cursor-pointer flex-col items-center gap-[10px] p-[40px] text-center"
      >
        <span className="icon-tile">
          <UploadSimple size={22} weight="duotone" aria-hidden />
        </span>
        <span className="text-[24px]">Drag &amp; drop assets here, or browse files</span>
        <span className="text-ink/75 text-[15px]">JPG, PNG, WebP, AVIF, SVG, MP4 or WebM — up to 50 MB each.</span>
      </button>
    </div>
  );
}
