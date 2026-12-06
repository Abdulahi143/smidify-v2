import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";
import { MagnifyingGlass, PencilLine, Plus, User } from "@phosphor-icons/react/dist/ssr";

export function TopBar() {
  return (
    <div className="flex flex-wrap items-center gap-[15px] py-[15px] md:py-[15px]">
      <form action="/admin" role="search" className="relative w-full max-w-[560px] min-w-0 md:flex-1">
        <label htmlFor="admin-search" className="sr-only">
          Search projects and posts
        </label>
        <MagnifyingGlass
          size={20}
          aria-hidden
          className="text-ink/60 pointer-events-none absolute top-1/2 left-[15px] -translate-y-1/2"
        />
        <input
          id="admin-search"
          name="q"
          type="search"
          placeholder="Search projects and posts"
          className="bg-[var(--a-field)] text-ink placeholder:text-ink/55 w-full rounded-[8px] py-[13px] pr-[15px] pl-[50px] text-[16px]"
        />
      </form>
      <div className="hidden flex-1 md:block" />
      <Link
        href="/admin/posts/new"
        className="text-ink flex items-center gap-[8px] rounded-[8px] bg-[var(--a-btn)] px-[18px] py-[12px] font-mono text-[15px] no-underline hover:bg-[var(--a-btn-hover)] hover:text-ink"
      >
        <PencilLine size={18} weight="duotone" aria-hidden /> <span className="max-sm:sr-only">New post</span>
      </Link>
      <Link
        href="/admin/projects/new"
        className="bg-cyan flex items-center gap-[8px] rounded-[8px] px-[18px] py-[12px] font-mono text-[15px] text-white no-underline hover:bg-cyan-600 hover:text-white"
      >
        <Plus size={18} weight="bold" aria-hidden /> <span className="max-sm:sr-only">New project</span>
      </Link>
      <Link href="/" className="mono text-ink/85 hover:text-ink">View site</Link>
      <ThemeToggle />
      <span className="bg-cyan grid size-[40px] place-items-center rounded-full text-white" aria-hidden>
        <User size={20} weight="duotone" />
      </span>
    </div>
  );
}
