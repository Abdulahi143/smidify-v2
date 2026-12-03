import type { Metadata } from "next";
import { Archive, ArrowBendUpLeft, At } from "@phosphor-icons/react/dist/ssr";
import { setQuoteHandled } from "@/lib/actions";
import { relativeTime } from "@/lib/format";
import { getAllQuoteRequests } from "@/lib/queries/admin-content";

export const metadata: Metadata = { title: "Quote requests" };

export default async function QuotesPage() {
  const quotes = await getAllQuoteRequests();
  const open = quotes.filter((q) => !q.handled).length;
  const done = quotes.length - open;
  return (
    <div className="flex flex-col gap-[20px] pt-[15px]">
      <header className="flex flex-wrap items-start justify-between gap-[20px]">
        <div className="flex max-w-[800px] flex-col gap-[10px]">
          <p className="eyebrow">
            01 / Inbound triage <span className="dot-live" /> <span className="text-[var(--a-mint)]">Live queue</span>
          </p>
          <h1 className="text-[32px] leading-[38px] md:text-[44px] md:leading-[48px]">Quote Requests</h1>
          <p className="text-ink/75 text-[17px] leading-[26px]">
            Review incoming client inquiries, qualify studio leads, or route spam and low-signal messages out of
            your active pipeline.
          </p>
        </div>
        <div className="panel mono w-full p-[20px] sm:w-auto sm:min-w-[270px]">
          <p className="meta text-[11px] uppercase">Triage velocity</p>
          <p className="mt-[10px] flex items-center gap-[12px]">
            <span className="font-grotesk text-[34px] leading-none">{open}</span>
            <span className="text-[var(--a-mint)] text-[12px] uppercase">Pending review</span>
          </p>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-[15px]">
        <p className="mono flex gap-[10px] text-[15px]" aria-label="Summary">
          <span className="bg-cyan rounded-full px-[18px] py-[10px] text-white">All ({quotes.length})</span>
          <span className="rounded-full bg-[var(--a-soft)] px-[18px] py-[10px]">Unread ({open})</span>
          <span className="rounded-full bg-[var(--a-soft)] px-[18px] py-[10px]">Handled ({done})</span>
        </p>
        <p className="meta uppercase">Sorted by newest first</p>
      </div>

      {quotes.length === 0 ? <p className="text-ink/70">No requests yet.</p> : null}
      <ul className="flex flex-col gap-[30px]">
        {quotes.map((q) => (
          <li key={q.id} className={`panel p-[20px] sm:p-[30px] ${q.handled ? "opacity-70" : ""}`}>
            <div className="flex flex-wrap items-center gap-[12px]">
              {!q.handled ? <span className="dot-live" /> : null}
              <h2 className="text-[26px] leading-[34px]">{q.company || q.name || q.email}</h2>
              {q.phone ? (
                <a href={`tel:${q.phone}`} className="mono text-ink rounded-full bg-[var(--a-field)] px-[12px] py-[4px] text-[14px] no-underline">
                  {q.phone}
                </a>
              ) : null}
              <span className="flex-1" />
              <span className={q.handled ? "mono text-[12px] uppercase" : "mono bg-[var(--a-mint-bg)] rounded-full px-[14px] py-[4px] text-[12px] text-[var(--a-mint-fg)] uppercase"}>
                {q.handled ? "Handled" : "Unread"}
              </span>
              <span className="meta">{relativeTime(q.created_at)}</span>
            </div>
            {q.message ? (
              <p className="well text-ink/85 mt-[20px] p-[20px] text-[17px] leading-[29px]">{q.message}</p>
            ) : null}
            <div className="mt-[20px] flex flex-wrap items-center justify-between gap-[15px]">
              <p className="meta flex items-center gap-[8px] uppercase">
                <At size={16} aria-hidden /> {q.kind || "External inquiry"} · {q.email}
              </p>
              <div className="flex gap-[10px]">
                <a
                  href={`mailto:${q.email}?subject=${encodeURIComponent("Your Smidify quote request")}`}
                  className="bg-cyan flex items-center gap-[8px] rounded-[6px] px-[20px] py-[12px] font-mono text-[15px] text-white no-underline hover:bg-cyan-600 hover:text-white"
                >
                  <ArrowBendUpLeft size={18} aria-hidden /> Reply
                </a>
                <form action={setQuoteHandled.bind(null, q.id, !q.handled)}>
                  <button
                    type="submit"
                    className="text-ink flex cursor-pointer items-center gap-[8px] rounded-[6px] bg-[var(--a-soft)] px-[20px] py-[12px] text-[15px] hover:bg-[var(--a-soft-hover)]"
                  >
                    <Archive size={18} aria-hidden /> {q.handled ? "Mark unhandled" : "Mark handled"}
                  </button>
                </form>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
