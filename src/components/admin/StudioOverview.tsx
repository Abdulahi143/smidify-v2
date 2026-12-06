import Link from "next/link";
import { ArrowRight, Clock } from "@phosphor-icons/react/dist/ssr";
import { ContentTable } from "./ContentTable";
import { Greeting } from "./Greeting";
import { PipelineBoard } from "./PipelineBoard";
import { QuoteList } from "./QuoteList";
import { StatRail } from "./StatRail";
import type { AdminCounts, ContentRow, ContentType } from "@/lib/queries/admin";
import type { PipelineItem } from "@/lib/queries/pipeline";
import type { QuoteRequest } from "@/lib/queries/quotes";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function StudioOverview({
  preview,
  counts,
  items,
  rows,
  quotes,
  type,
  q,
}: {
  preview: boolean;
  counts: AdminCounts;
  items: PipelineItem[];
  rows: ContentRow[];
  quotes: QuoteRequest[];
  type: ContentType;
  q?: string;
}) {
  return (
    <div className="flex flex-col gap-[30px] pt-[30px]">
      <header className="flex flex-wrap items-start justify-between gap-[15px]">
        <div className="flex flex-col gap-[10px]">
          <p className="eyebrow">
            <span className="dot-live" /> Studio operations / Overview
          </p>
          <Greeting />
          <p className="text-ink/80 text-[19px] leading-[30px] md:text-[22px]">
            <span className="text-[var(--a-mint)]">{plural(counts.quotes, "new quote request")}</span> and{" "}
            <strong className="font-medium">{plural(counts.drafts, "draft")}</strong> waiting for review.
          </p>
        </div>
        <p className="meta flex items-center gap-[10px] rounded-[8px] bg-[var(--a-soft)] px-[18px] py-[12px] uppercase">
          <Clock size={20} aria-hidden /> {preview ? "Sample data" : "Sync: live"}
        </p>
      </header>

      <StatRail
        stats={[
          { label: "Published projects", value: counts.publishedProjects, href: "/admin/projects?status=published" },
          { label: "Blog posts", value: counts.publishedPosts, href: "/admin/posts?status=published" },
          { label: "Drafts", value: counts.drafts, href: "#content-h" },
          { label: "Quote requests", value: counts.quotes, href: "/admin/quotes" },
        ]}
      />

      <section aria-labelledby="pipeline-h" className="panel p-[30px]">
        <div className="mb-[20px] flex flex-wrap items-center justify-between gap-[10px]">
          <div className="flex flex-wrap items-center gap-[15px]">
            <h2 id="pipeline-h" className="text-[30px] leading-[40px]">
              Client pipeline
            </h2>
            <span className="mono rounded-full bg-[var(--a-soft)] px-[12px] py-[5px] text-[14px]">
              Idea → production
            </span>
          </div>
          <p className="mono flex items-center gap-[10px] text-[14px]">
            <span className="text-ink/75">{counts.pipeline} active</span>
            <Link href="/admin/pipeline" className="text-ink flex items-center gap-[6px] no-underline hover:text-cyan-700">
              Open board <ArrowRight size={16} aria-hidden />
            </Link>
          </p>
        </div>
        <PipelineBoard items={items} compact />
      </section>

      <div className="grid gap-[30px] lg:grid-cols-[7fr_4fr]">
        <ContentTable rows={rows} type={type} q={q || undefined} />
        <QuoteList quotes={quotes} />
      </div>
    </div>
  );
}
