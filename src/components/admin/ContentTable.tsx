import Link from "next/link";
import { Archive } from "@phosphor-icons/react/dist/ssr";
import { SegmentedLinks, Tag } from "@/components/ui";
import { updatedLabel } from "@/lib/format";
import type { ContentRow, ContentStatus, ContentType } from "@/lib/queries/admin";

const STATUS: Record<ContentStatus, { label: string; tone: "neutral" | "magenta" | "cyan" }> = {
  draft: { label: "Draft", tone: "neutral" },
  in_review: { label: "In review", tone: "magenta" },
  published: { label: "Published", tone: "cyan" },
};

const TYPES = [
  { value: "all", label: "All" },
  { value: "projects", label: "Projects" },
  { value: "posts", label: "Posts" },
] as const;

export function ContentTable({
  rows,
  type,
  q,
}: {
  rows: ContentRow[];
  type: ContentType;
  q?: string;
}) {
  const options = TYPES.map((t) => {
    const params = new URLSearchParams();
    if (t.value !== "all") params.set("type", t.value);
    if (q) params.set("q", q);
    const qs = params.toString();
    return { ...t, href: qs ? `/admin?${qs}` : "/admin" };
  });

  return (
    <section aria-labelledby="content-h" className="panel p-[30px]">
      <div className="flex flex-wrap items-center justify-between gap-[15px]">
        <h2 id="content-h" className="text-[30px] leading-[40px]">
          Site content
        </h2>
        <SegmentedLinks options={options} value={type} label="Content type" />
      </div>

      <div className="well mt-[20px] overflow-x-auto">
        <table className="w-full text-left text-[16px]">
          <thead>
            <tr className="bg-[var(--a-soft)]">
              <th scope="col" className="meta px-[20px] py-[14px] font-normal uppercase">Title</th>
              <th scope="col" className="meta px-[10px] py-[14px] font-normal uppercase">Type</th>
              <th scope="col" className="meta px-[10px] py-[14px] font-normal uppercase">Status</th>
              <th scope="col" className="meta px-[20px] py-[14px] text-right font-normal uppercase">Updated</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const status = STATUS[r.status];
              return (
                <tr key={`${r.type}-${r.id}`} className="border-t border-[var(--a-line)]">
                  <td className="px-[20px] py-[15px]">
                    <Link
                      href={`/admin/${r.type === "project" ? "projects" : "posts"}/${r.id}`}
                      className="text-ink no-underline hover:text-cyan-700"
                    >
                      {r.title}
                    </Link>
                  </td>
                  <td className="px-[10px] py-[15px] capitalize">{r.type}</td>
                  <td className="px-[10px] py-[15px]">
                    <Tag tone={status.tone}>{status.label}</Tag>
                  </td>
                  <td className="px-[20px] py-[15px] text-right whitespace-nowrap">{updatedLabel(r.updated_at)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 ? (
          <div className="flex flex-col items-center px-[20px] py-[70px] text-center">
            <span className="icon-tile size-[60px]">
              <Archive size={28} weight="duotone" aria-hidden />
            </span>
            <p className="mt-[20px] text-[24px]">Nothing matches.</p>
            <p className="text-ink/75 mt-[5px] max-w-[40ch] text-[15px]">
              Create a new project or blog post from the top bar to populate your studio archive.
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
