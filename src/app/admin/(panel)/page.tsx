import Link from "next/link";
import { ArrowRight, Clock } from "@phosphor-icons/react/dist/ssr";
import { ContentTable, Greeting, PipelineBoard, QuoteList, StatRail } from "@/components/admin";
import { getAdminCounts, type ContentType } from "@/lib/queries/admin";
import { getSiteContent } from "@/lib/queries/admin";
import { getPipelineItems } from "@/lib/queries/pipeline";
import { getOpenQuoteRequests } from "@/lib/queries/quotes";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function parseType(v: string | string[] | undefined): ContentType {
  return v === "projects" || v === "posts" ? v : "all";
}

export default async function AdminOverview({ searchParams }: PageProps<"/admin">) {
  const params = await searchParams;
  const type = parseType(params.type);
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";

  const [counts, items, rows, quotes] = await Promise.all([
    getAdminCounts(),
    getPipelineItems(),
    getSiteContent(type, q || undefined),
    getOpenQuoteRequests(),
  ]);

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
          <Clock size={20} aria-hidden /> Sync: live
        </p>
      </header>

      <StatRail
        stats={[
          { label: "Published projects", value: counts.publishedProjects },
          { label: "Blog posts", value: counts.publishedPosts },
          { label: "Drafts", value: counts.drafts },
          { label: "Quote requests", value: counts.quotes },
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
