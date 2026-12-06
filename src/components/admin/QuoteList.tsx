import Link from "next/link";

import { relativeTime } from "@/lib/format";
import { QuoteActions } from "./QuoteActions";
import type { QuoteRequest } from "@/lib/queries/quotes";

const initials = (s: string) => s.replace(/[^a-z0-9]/gi, "").slice(0, 2).toUpperCase();

export function QuoteList({ quotes }: { quotes: QuoteRequest[] }) {
  return (
    <section aria-labelledby="quotes-h" className="panel p-[30px]">
      <div className="flex items-center justify-between gap-[10px]">
        <h2 id="quotes-h" className="flex items-center gap-[12px] text-[30px] leading-[40px]">
          Quote requests
          {quotes.length > 0 ? <span className="badge-mint">{quotes.length}</span> : null}
        </h2>
        <Link href="/admin/quotes" className="meta uppercase no-underline hover:text-ink">
          View all
        </Link>
      </div>
      {quotes.length === 0 ? (
        <p className="text-ink/70 mt-[20px]">No new requests.</p>
      ) : (
        <ul className="mt-[20px] flex flex-col gap-[20px]">
          {quotes.map((q) => {
            const title = q.company || q.name || q.email;
            return (
              <li key={q.id} className="well p-[20px]">
                <div className="flex items-center gap-[12px]">
                  <span className="bg-cyan grid size-[40px] shrink-0 place-items-center rounded-[10px] font-mono text-[14px] text-white">
                    {initials(title)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[18px] leading-6">{title}</p>
                    <p className="meta uppercase">{relativeTime(q.created_at)}</p>
                  </div>
                  <span className="bg-[var(--a-soft)] text-[var(--a-mint)] rounded-[6px] px-[10px] py-[5px] font-mono text-[12px]">
                    New
                  </span>
                </div>
                <div className="mt-[15px]"><QuoteActions id={q.id} email={q.email} /></div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
