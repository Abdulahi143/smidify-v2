"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Flag,
  FolderOpen,
  GearSix,
  Images,
  Kanban,
  Receipt,
  List,
  SignOut,
  X,
  SquaresFour,
  TextAlignLeft,
  Wrench,
  type Icon,
} from "@phosphor-icons/react";
import { signOut } from "@/lib/actions";
import type { AdminCounts } from "@/lib/queries/admin";
import { AdminBrand } from "./AdminBrand";

type Item = { href: string; label: string; icon: Icon; count?: number; alert?: boolean };

export function Sidebar({ counts, email }: { counts: AdminCounts; email: string }) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname; // auto-closes on navigation
  const items: Item[] = [
    { href: "/admin", label: "Overview", icon: SquaresFour },
    { href: "/admin/pipeline", label: "Pipeline", icon: Kanban, count: counts.pipeline },
    { href: "/admin/projects", label: "Projects", icon: FolderOpen, count: counts.projects },
    { href: "/admin/website", label: "Website & milestones", icon: Flag },
    { href: "/admin/posts", label: "Blog posts", icon: TextAlignLeft, count: counts.posts },
    { href: "/admin/services", label: "Services", icon: Wrench, count: counts.services },
    { href: "/admin/quotes", label: "Quote requests", icon: Receipt, count: counts.quotes, alert: true },
    { href: "/admin/media", label: "Media", icon: Images },
    { href: "/admin/settings", label: "Settings", icon: GearSix },
  ];
  const isCurrent = (href: string) =>
    href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="flex flex-col gap-[20px] bg-[var(--a-side)] px-5 py-[16px] md:sticky md:top-0 md:h-screen md:gap-[30px] md:overflow-y-auto md:px-[20px] md:py-[30px]">
      <div className="flex items-center justify-between px-[10px]">
        <Link href="/admin" aria-label="Smidify admin home" className="text-ink no-underline hover:text-ink">
          <AdminBrand />
        </Link>
        <button
          type="button"
          onClick={() => setOpenPath(open ? null : pathname)}
          aria-expanded={open}
          aria-controls="admin-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="text-ink grid size-[44px] cursor-pointer place-items-center rounded-[8px] bg-[var(--a-soft)] md:hidden"
        >
          {open ? <X size={22} aria-hidden /> : <List size={22} aria-hidden />}
        </button>
      </div>

      <div id="admin-menu" className={clsx("flex-col gap-[30px] md:flex md:flex-1", open ? "flex" : "hidden")}>
      <nav aria-label="Admin" className="md:flex-1">
        <ul className="flex flex-col gap-[5px]">
          {items.map(({ href, label, icon: Icon, count, alert }) => {
            const current = isCurrent(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={current ? "page" : undefined}
                  className={clsx(
                    "flex items-center gap-[12px] rounded-[6px] px-[12px] py-[11px] text-[16px] no-underline transition-colors",
                    current
                      ? "bg-cyan text-white hover:text-white"
                      : "text-ink/85 hover:bg-[var(--a-soft)] hover:text-ink",
                  )}
                >
                  <Icon size={20} weight="duotone" aria-hidden />
                  <span className="flex-1">{label}</span>
                  {count !== undefined ? (
                    <span className={alert && count > 0 ? "badge-mint" : "badge-dim"}>{count}</span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex flex-col gap-[10px] px-[10px]">
        <p className="leading-5">
          <span className="meta text-[11px] uppercase">Signed in as</span>
          <br />
          <span className="text-[15px] break-all">{email}</span>
        </p>
        <form action={signOut}>
          <button
            type="submit"
            className="text-ink/90 flex w-full cursor-pointer items-center justify-center gap-[8px] rounded-[6px] bg-[var(--a-soft)] py-[10px] text-[14px] hover:bg-[var(--a-soft-hover)]"
          >
            <SignOut size={18} weight="duotone" aria-hidden /> Sign out
          </button>
        </form>
      </div>
      </div>
    </aside>
  );
}
