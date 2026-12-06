import Link from "next/link";
import { Archive, MagnifyingGlass, Plus } from "@phosphor-icons/react/dist/ssr";
import { SegmentedLinks, Tag } from "@/components/ui";
import { updatedLabel } from "@/lib/format";
import type { ContentStatus } from "@/lib/queries/admin";
import type { ListRow } from "@/lib/queries/admin-content";
import { DeleteButton } from "./DeleteButton";

const STATUS: Record<ContentStatus, { label: string; tone: "neutral" | "magenta" | "cyan" }> = {
  draft: { label: "Draft", tone: "neutral" },
  in_review: { label: "In review", tone: "magenta" },
  published: { label: "Published", tone: "cyan" },
};

const FILTERS = [
  { value: "", label: "All" },
  { value: "draft", label: "Draft" },
  { value: "in_review", label: "In review" },
  { value: "published", label: "Published" },
] as const;

export function ContentList({
  kind,
  rows,
  q,
  status,
  remove,
}: {
  kind: "projects" | "posts";
  rows: ListRow[];
  q?: string;
  status?: ContentStatus;
  remove: (id: string) => Promise<void>;
}) {
  const base = `/admin/${kind}`;
  const noun = kind === "projects" ? "project" : "post";
  const options = FILTERS.map((f) => {
    const params = new URLSearchParams();
    if (f.value) params.set("status", f.value);
    if (q) params.set("q", q);
    const qs = params.toString();
    return { ...f, href: qs ? `${base}?${qs}` : base };
  });

  return (
    <section aria-labelledby="list-h" className="flex flex-col gap-[20px] pt-[15px]">
      <h1 id="list-h" className="sr-only">
        {kind === "projects" ? "Projects" : "Blog posts"}
      </h1>
      <div className="flex flex-wrap items-center justify-between gap-[15px]">
        <SegmentedLinks options={options} value={status ?? ""} label="Status" />
        <div className="flex flex-wrap items-center gap-[10px]">
          <form action={base} role="search" className="relative w-[340px] max-w-full">
            <label htmlFor="list-q" className="sr-only">
              Search {kind}
            </label>
            <MagnifyingGlass size={18} aria-hidden className="text-ink/60 pointer-events-none absolute top-1/2 left-[14px] -translate-y-1/2" />
            <input
              id="list-q"
              name="q"
              maxLength={100}
              type="search"
              defaultValue={q}
              placeholder="Search titles…"
              className="bg-[var(--a-field)] text-ink placeholder:text-ink/55 w-full rounded-[8px] py-[13px] pr-[15px] pl-[44px] text-[15px]"
            />
            {status ? <input type="hidden" name="status" value={status} /> : null}
          </form>
          <Link
            href={`${base}/new`}
            className="bg-cyan flex items-center gap-[8px] rounded-[8px] px-[18px] py-[12px] font-mono text-[15px] text-white no-underline hover:bg-cyan-600 hover:text-white"
          >
            <Plus size={18} weight="bold" aria-hidden /> New {noun}
          </Link>
        </div>
      </div>

      <div className="panel overflow-x-auto">
        <table className="w-full text-left">
          <caption className="sr-only">{kind}</caption>
          <thead>
            <tr>
              <th scope="col" className="meta px-[30px] py-[20px] font-normal uppercase">Title</th>
              <th scope="col" className="meta px-[10px] py-[20px] font-normal uppercase">Status</th>
              <th scope="col" className="meta px-[10px] py-[20px] font-normal uppercase">Updated</th>
              <th scope="col" className="px-[30px] py-[20px]"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const s = STATUS[r.status];
              return (
                <tr key={r.id} className="border-t border-[var(--a-line)]">
                  <td className="px-[30px] py-[16px]">
                    <Link href={`${base}/${r.id}`} className="text-ink no-underline hover:text-cyan-700">
                      {r.title}
                    </Link>
                  </td>
                  <td className="px-[10px] py-[16px]"><Tag tone={s.tone}>{s.label}</Tag></td>
                  <td className="px-[10px] py-[16px] whitespace-nowrap">{updatedLabel(r.updated_at)}</td>
                  <td className="px-[30px] py-[16px] text-right">
                    <DeleteButton title={r.title} action={remove.bind(null, r.id)} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 ? (
          <div className="flex flex-col items-center px-[20px] py-[90px] text-center">
            <span className="icon-tile size-[80px] rounded-[14px]">
              <Archive size={36} weight="duotone" aria-hidden />
            </span>
            <p className="mt-[20px] text-[28px]">Nothing matches.</p>
            <p className="text-ink/75 mt-[5px]">{q || status ? "Try a different search or clear the filters." : "Create your first " + noun + " to get started."}</p>
            <Link
              href={q || status ? base : `${base}/new`}
              className="bg-cyan mt-[25px] flex items-center gap-[8px] rounded-[8px] px-[22px] py-[14px] font-mono text-[15px] text-white no-underline hover:bg-cyan-600 hover:text-white"
            >
              {q || status ? "Clear filters" : <> <Plus size={18} weight="bold" aria-hidden /> New {noun}</>}
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
