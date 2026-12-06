"use client";

import { Moon, Sun } from "@phosphor-icons/react";

/** Flips data-theme on the admin shell and remembers it; CSS shows the matching icon. */
export function ThemeToggle() {
  function toggle() {
    const shell = document.querySelector<HTMLElement>(".admin-shell");
    if (!shell) return;
    const light =
      shell.dataset.theme === "light" ||
      (!shell.dataset.theme && window.matchMedia("(prefers-color-scheme: light)").matches);
    const next = light ? "dark" : "light";
    shell.dataset.theme = next;
    try {
      localStorage.setItem("admin-theme", next);
    } catch {}
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle light or dark mode"
      title="Toggle light / dark"
      className="text-ink grid size-[44px] cursor-pointer place-items-center rounded-[8px] bg-[var(--a-btn)] hover:bg-[var(--a-btn-hover)]"
    >
      <Sun className="ico-sun" size={20} weight="duotone" aria-hidden />
      <Moon className="ico-moon" size={20} weight="duotone" aria-hidden />
    </button>
  );
}
