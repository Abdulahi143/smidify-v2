import type { Metadata } from "next";
import { FilmStrip, FileImage, HardDrives, VectorTwo } from "@phosphor-icons/react/dist/ssr";
import { MediaLibrary } from "@/components/admin/MediaLibrary";
import { formatBytes } from "@/lib/format";
import { listMedia } from "@/lib/queries/media";

export const metadata: Metadata = { title: "Media" };

export default async function MediaPage() {
  const assets = await listMedia();
  const count = (k: string) => assets.filter((a) => a.kind === k).length;
  const total = assets.reduce((n, a) => n + a.size, 0);
  const largest = assets.reduce((m, a) => Math.max(m, a.size), 0);

  return (
    <div className="flex flex-col gap-[30px] pt-[15px]">
      <header className="flex max-w-[860px] flex-col gap-[10px]">
        <p className="eyebrow">
          01 / Assets &amp; storage <span className="dot-live" /> <span className="text-[var(--a-mint)]">Public bucket</span>
        </p>
        <h1 className="text-[32px] leading-[38px] md:text-[44px] md:leading-[48px]">Media &amp; Asset Library</h1>
        <p className="text-ink/75 text-[17px] leading-[26px]">
          Upload, browse and clean up the images, videos and vector files used across the site. Paths are served from the
          public <span className="mono">media</span> bucket.
        </p>
      </header>

      <dl className="grid gap-[20px] md:grid-cols-3">
        <div className="panel p-[25px]">
          <dt className="meta flex items-center justify-between uppercase">
            Total assets
            <span className="icon-tile">
              <HardDrives size={20} weight="duotone" aria-hidden />
            </span>
          </dt>
          <dd className="mt-[10px] flex items-end gap-[10px]">
            <span className="text-[40px] leading-[44px] md:text-[56px] md:leading-[56px] font-medium">{assets.length}</span>
            <span className="meta mb-[6px] uppercase">files</span>
          </dd>
          <p className="mono mt-[15px] flex flex-wrap gap-x-[20px] gap-y-[6px] text-[13px]">
            <span className="flex items-center gap-[6px]"><FileImage size={16} aria-hidden /> {count("image")} images</span>
            <span className="flex items-center gap-[6px]"><FilmStrip size={16} aria-hidden /> {count("video")} videos</span>
            <span className="flex items-center gap-[6px]"><VectorTwo size={16} aria-hidden /> {count("vector")} vectors</span>
          </p>
        </div>
        <div className="panel p-[25px]">
          <dt className="meta uppercase">Storage used</dt>
          <dd className="mt-[10px] text-[40px] leading-[44px] md:text-[56px] md:leading-[56px] font-medium">{formatBytes(total)}</dd>
          <p className="meta mt-[15px] uppercase">Across every folder in the bucket</p>
        </div>
        <div className="panel p-[25px]">
          <dt className="meta uppercase">Largest file</dt>
          <dd className="mt-[10px] text-[40px] leading-[44px] md:text-[56px] md:leading-[56px] font-medium">{formatBytes(largest)}</dd>
          <p className="meta mt-[15px] uppercase">Keep videos compressed for fast pages</p>
        </div>
      </dl>

      <MediaLibrary assets={assets} />
    </div>
  );
}
