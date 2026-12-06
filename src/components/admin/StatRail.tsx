import Link from "next/link";
import { FileText, FolderOpen, PencilLine, Receipt } from "@phosphor-icons/react/dist/ssr";

const ICONS = [FolderOpen, FileText, PencilLine, Receipt];
const CAPTIONS = ["Portfolio archive", "Editorial index", "Awaiting review", "Inbound leads"];

export function StatRail({ stats }: { stats: readonly { label: string; value: number; href: string }[] }) {
  return (
    <section aria-label="Totals">
      <dl className="grid grid-cols-1 gap-[30px] sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, href }, i) => {
          const Icon = ICONS[i] ?? FileText;
          const hot = i === stats.length - 1 && value > 0;
          return (
            <div key={label} className={`panel flex min-h-[218px] flex-col p-[30px] ${hot ? "panel-mint" : ""}`}>
              <div className="flex items-start justify-between">
                <dt className={`meta uppercase ${hot ? "!text-[var(--a-mint)]" : ""}`}><Link className="text-inherit no-underline hover:underline" href={href}>{label}</Link></dt>
                <span className={`icon-tile ${hot ? "icon-tile-mint" : ""}`}>
                  <Icon size={20} weight="duotone" aria-hidden />
                </span>
              </div>
              <dd className="mt-auto flex items-end justify-between">
                <span className="text-[40px] leading-[44px] md:text-[56px] md:leading-[56px] font-medium">{value}</span>
                {hot ? (
                  <svg width="80" height="26" viewBox="0 0 80 26" fill="none" aria-hidden>
                    <path className="spark" d="M1 20 L20 17 L38 19 L60 8 L79 3" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                ) : (
                  <span className="mb-[18px] w-[75px] border-t border-dashed border-[var(--a-line-strong)]" aria-hidden />
                )}
              </dd>
              <p className={`meta mt-[20px] uppercase ${hot ? "!text-[var(--a-mint)]" : ""}`}>{CAPTIONS[i]}</p>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
