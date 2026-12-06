import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Plus, Receipt } from "@phosphor-icons/react/dist/ssr";
import { PipelineItemEditor } from "@/components/admin/PipelineItemEditor";
import { PipelineBoard } from "@/components/admin";
import { SegmentedLinks } from "@/components/ui";
import { KIND_FILTERS, isKind, type ProjectKind } from "@/lib/content/kinds";
import { getAdminCounts } from "@/lib/queries/admin";
import { getPipelineItems, type PipelineItem } from "@/lib/queries/pipeline";

export const metadata: Metadata = { title: "Pipeline" };

const ALIASES: Record<ProjectKind, string[]> = {
  website: ["web", "website"],
  mobile: ["mobile"],
  network: ["network"],
  ai: ["ai"],
};

/** Item kinds are free text like "Web · AI", so match on whole words. */
function hasKind(item: PipelineItem, kind: ProjectKind) {
  const words = item.kind.toLowerCase().split(/[^a-z]+/);
  return ALIASES[kind].some((a) => words.includes(a));
}

export default function PipelinePage({
  searchParams,
}: PageProps<"/admin/pipeline">) {
  return (
    <Suspense fallback={<div className="pt-[15px]" aria-busy="true" />}>
      <PipelineContent searchParams={searchParams} />
    </Suspense>
  );
}

async function PipelineContent({
  searchParams,
}: {
  searchParams: PageProps<"/admin/pipeline">["searchParams"];
}) {
  const { kind: raw } = await searchParams;
  const kind = typeof raw === "string" && isKind(raw) ? raw : "";

  const [all, counts] = await Promise.all([
    getPipelineItems(),
    getAdminCounts(),
  ]);
  const items = kind ? all.filter((i) => hasKind(i, kind)) : all;

  return (
    <div className="flex flex-col gap-[20px] pt-[15px]">
      <header className="flex flex-wrap items-end justify-between gap-[15px]">
        <div className="flex flex-col gap-[10px]">
          <p className="eyebrow">Studio operations / 7-stage flow</p>
          <div className="flex flex-wrap items-center gap-[15px]">
            <h1 className="text-[32px] leading-[38px] md:text-[44px] md:leading-[48px]">
              Client pipeline
            </h1>
            <span className="mono rounded-full bg-[var(--a-soft)] px-[14px] py-[7px] text-[14px]">
              Idea → production, {all.length} active
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-[10px]">
          <PipelineItemEditor />
          <Link
            href="/admin/projects/new"
            className="bg-cyan flex items-center gap-[8px] rounded-[8px] px-[22px] py-[14px] font-mono text-[15px] text-white no-underline hover:bg-cyan-600 hover:text-white"
          >
            <Plus size={18} weight="bold" aria-hidden /> New project
          </Link>
        </div>
      </header>

      {counts.quotes > 0 ? (
        <section className="panel panel-mint flex flex-wrap items-center gap-[20px] p-[20px]">
          <span className="icon-tile icon-tile-mint size-[46px]">
            <Receipt size={22} weight="duotone" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="flex items-center gap-[10px] text-[22px] leading-[30px]">
              <span className="dot-live" /> {counts.quotes} Quote Request
              {counts.quotes === 1 ? "" : "s"} Waiting
            </h2>
            <p className="text-ink/75 text-[15px]">
              Inbound client briefs ready for triage into Stage 01 Idea.
            </p>
          </div>
          <Link
            href="/admin/quotes"
            className="text-ink hover:text-ink flex items-center gap-[10px] rounded-[8px] bg-[var(--a-soft)] px-[20px] py-[14px] font-mono text-[15px] no-underline hover:bg-[var(--a-soft-hover)]"
          >
            Review &amp; Move to Idea <ArrowRight size={18} aria-hidden />
          </Link>
        </section>
      ) : null}

      <SegmentedLinks
        label="Filter by kind"
        value={kind}
        className="self-start"
        options={KIND_FILTERS.map((f) => ({
          ...f,
          href: f.value ? `/admin/pipeline?kind=${f.value}` : "/admin/pipeline",
        }))}
      />
      <PipelineBoard items={items} />
    </div>
  );
}
