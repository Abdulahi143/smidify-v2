"use client";

import Link from "next/link";
import clsx from "clsx";
import { useEffect, useId, useState, useTransition } from "react";
import {
  Buildings,
  Database,
  Envelope,
  Globe,
  ShieldCheck,
  SignOut,
  User,
  Warning,
} from "@phosphor-icons/react";
import { exportPortfolio, purgeSiteCache, saveSiteSettings } from "@/lib/actions/settings";
import { signOut } from "@/lib/actions";
import { SPAM_LEVELS, type SiteSettings } from "@/lib/validation/settings";

const SPAM_COPY: Record<(typeof SPAM_LEVELS)[number], { label: string; hint: string }> = {
  low: { label: "Low", hint: "Permissive — only obvious bots are held back." },
  medium: { label: "Medium", hint: "Balanced — recommended for most studios." },
  high: { label: "High", hint: "Strict — more messages are held for review." },
};

const SECTIONS = [
  { id: "general", label: "General" },
  { id: "domain", label: "Domain & hosting" },
  { id: "quotes", label: "Quote routing" },
  { id: "account", label: "Account & security" },
] as const;

const control =
  "bg-[var(--a-well)] text-ink placeholder:text-ink/55 w-full rounded-[8px] px-[14px] py-[12px] text-[16px] aria-invalid:ring-1 aria-invalid:ring-magenta";

function Section({
  id,
  icon: Icon,
  title,
  description,
  children,
}: {
  id: string;
  icon: typeof Buildings;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="panel scroll-mt-[20px] p-[30px]">
      <header className="mb-[25px] flex items-center gap-[15px]">
        <span className="icon-tile">
          <Icon size={22} weight="duotone" aria-hidden />
        </span>
        <div>
          <h2 id={`${id}-h`} className="text-[24px] leading-[30px]">
            {title}
          </h2>
          <p className="text-ink/70 text-[15px]">{description}</p>
        </div>
      </header>
      {children}
    </section>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={clsx(
        "relative h-[28px] w-[50px] shrink-0 cursor-pointer rounded-full transition-colors",
        checked ? "bg-cyan" : "bg-[var(--a-btn-hover)]",
      )}
    >
      <span
        className={clsx(
          "absolute top-[3px] size-[22px] rounded-full bg-white shadow transition-[left]",
          checked ? "left-[25px]" : "left-[3px]",
        )}
      />
    </button>
  );
}

function Err({ children }: { children?: string }) {
  return children ? (
    <p role="alert" className="text-magenta mt-[5px] text-[14px]">
      {children}
    </p>
  ) : null;
}

export function SettingsForm({
  initial,
  missingTable,
  email,
  siteUrl,
  storageHost,
}: {
  initial: SiteSettings;
  missingTable: boolean;
  email: string;
  siteUrl: string;
  storageHost: string;
}) {
  const uid = useId();
  const [saved, setSaved] = useState(initial);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();
  const [savedAt, setSavedAt] = useState<string>();
  const [saving, startSave] = useTransition();
  const [tool, startTool] = useTransition();
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setMessage(undefined);
  };

  function save() {
    startSave(async () => {
      const res = await saveSiteSettings(values);
      if (res.ok) {
        setSaved(values);
        setErrors({});
        setSavedAt(new Date(res.savedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
        setMessage({ ok: true, text: "Settings saved." });
      } else {
        setErrors(res.fieldErrors);
        setMessage({ ok: false, text: res.message ?? "Fix the highlighted fields." });
      }
    });
  }

  function discard() {
    setValues(saved);
    setErrors({});
    setMessage(undefined);
  }

  function runTool(fn: () => Promise<string>) {
    startTool(async () => {
      try {
        setMessage({ ok: true, text: await fn() });
      } catch (e) {
        setMessage({ ok: false, text: e instanceof Error ? e.message : "Something went wrong." });
      }
    });
  }

  async function download() {
    const json = await exportPortfolio();
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "smidify-portfolio.json";
    a.click();
    URL.revokeObjectURL(url);
    return "Portfolio export downloaded.";
  }

  return (
    <div className="flex flex-col gap-[30px] pb-[40px]">
      <nav aria-label="Settings sections" className="mono flex flex-wrap gap-[10px] text-[15px]">
        {SECTIONS.map((s, i) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className={clsx(
              "text-ink rounded-[8px] px-[18px] py-[10px] no-underline hover:text-ink",
              i === 0 ? "bg-cyan !text-white" : "bg-[var(--a-btn)] hover:bg-[var(--a-btn-hover)]",
            )}
          >
            {s.label}
          </a>
        ))}
        <Link href="/admin/settings/website" className="text-ink rounded-[8px] bg-[var(--a-btn)] px-[18px] py-[10px] no-underline hover:bg-[var(--a-btn-hover)]">Website &amp; password</Link>
      </nav>

      {missingTable ? (
        <p role="status" className="panel text-[15px] p-[20px]">
          <Warning size={18} aria-hidden className="mr-[8px] inline" />
          Apply Supabase migration <span className="mono">0005_site_settings.sql</span> to save these settings. Until then
          the form shows defaults.
        </p>
      ) : null}

      <Section id="general" icon={Buildings} title="Studio profile" description="Public-facing brand details and the main contact point.">
        <div className="grid gap-[20px] md:grid-cols-2">
          <div>
            <label htmlFor={`${uid}-name`} className="meta uppercase">Studio name</label>
            <input
              id={`${uid}-name`}
              className={clsx(control, "mt-[6px]")}
              value={values.studioName}
              maxLength={80}
              aria-invalid={errors.studioName ? true : undefined}
              onChange={(e) => set("studioName", e.target.value)}
            />
            <Err>{errors.studioName}</Err>
          </div>
          <div>
            <label htmlFor={`${uid}-email`} className="meta uppercase">Contact email</label>
            <input
              id={`${uid}-email`}
              type="email"
              className={clsx(control, "mt-[6px]")}
              value={values.contactEmail}
              aria-invalid={errors.contactEmail ? true : undefined}
              onChange={(e) => set("contactEmail", e.target.value)}
            />
            <Err>{errors.contactEmail}</Err>
          </div>
          <div className="md:col-span-2">
            <div className="flex items-center justify-between">
              <label htmlFor={`${uid}-desc`} className="meta uppercase">Description &amp; positioning</label>
              <span className="meta">{values.description.length} / 180</span>
            </div>
            <textarea
              id={`${uid}-desc`}
              rows={3}
              className={clsx(control, "mt-[6px] resize-y")}
              value={values.description}
              maxLength={180}
              aria-invalid={errors.description ? true : undefined}
              onChange={(e) => set("description", e.target.value)}
            />
            <Err>{errors.description}</Err>
          </div>
        </div>
      </Section>

      <Section id="domain" icon={Globe} title="Domain & hosting" description="Where the site and its media are served from. Edit these in your hosting environment.">
        <dl className="grid gap-[15px] md:grid-cols-2">
          <div className="well p-[20px]">
            <dt className="meta uppercase">Site URL</dt>
            <dd className="mono mt-[8px] text-[18px] break-all">{siteUrl}</dd>
            <p className="meta mt-[10px]">Set by NEXT_PUBLIC_SITE_URL</p>
          </div>
          <div className="well p-[20px]">
            <dt className="meta uppercase">Media storage host</dt>
            <dd className="mono mt-[8px] text-[18px] break-all">{storageHost || "Not configured"}</dd>
            <p className="meta mt-[10px]">Set by NEXT_PUBLIC_SUPABASE_URL</p>
          </div>
        </dl>
      </Section>

      <Section id="quotes" icon={Envelope} title="Quote request routing" description="How incoming quote requests are handled.">
        <p className="text-ink/70 mb-[20px] text-[14px]">
          These preferences are stored with your studio settings. The quote form saves requests to the dashboard; sending
          email alerts and auto-replies needs a mail provider to be connected separately.
        </p>
        <div className="flex flex-col gap-[20px]">
          <div className="well flex items-center justify-between gap-[20px] p-[20px]">
            <div>
              <p className="text-[19px]">Instant email alert</p>
              <p className="text-ink/70 text-[15px]">Notify the forwarding address whenever a quote request arrives.</p>
            </div>
            <Toggle label="Instant email alert" checked={values.instantAlert} onChange={(v) => set("instantAlert", v)} />
          </div>
          <div className="well p-[20px]">
            <label htmlFor={`${uid}-fwd`} className="meta uppercase">Forwarding email</label>
            <input
              id={`${uid}-fwd`}
              type="email"
              className={clsx(control, "mt-[6px] !bg-[var(--a-field)]")}
              value={values.forwardEmail}
              aria-invalid={errors.forwardEmail ? true : undefined}
              onChange={(e) => set("forwardEmail", e.target.value)}
            />
            <Err>{errors.forwardEmail}</Err>
          </div>
          <div className="well p-[20px]">
            <div className="flex items-center justify-between gap-[20px]">
              <div>
                <p className="text-[19px]">Auto-reply confirmation</p>
                <p className="text-ink/70 text-[15px]">Message sent to prospective clients after they submit.</p>
              </div>
              <Toggle label="Auto-reply confirmation" checked={values.autoReply} onChange={(v) => set("autoReply", v)} />
            </div>
            <label htmlFor={`${uid}-reply`} className="meta mt-[20px] block uppercase">Message body</label>
            <textarea
              id={`${uid}-reply`}
              rows={3}
              className={clsx(control, "mt-[6px] resize-y !bg-[var(--a-field)]")}
              value={values.autoReplyBody}
              maxLength={1000}
              aria-invalid={errors.autoReplyBody ? true : undefined}
              onChange={(e) => set("autoReplyBody", e.target.value)}
            />
            <Err>{errors.autoReplyBody}</Err>
          </div>
          <fieldset className="well p-[20px]">
            <legend className="meta px-[0] uppercase">Spam &amp; bot sensitivity</legend>
            <div className="mt-[10px] flex flex-wrap gap-[10px]" role="radiogroup">
              {SPAM_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  role="radio"
                  aria-checked={values.spamLevel === lvl}
                  onClick={() => set("spamLevel", lvl)}
                  className={clsx(
                    "mono cursor-pointer rounded-[8px] px-[20px] py-[10px] text-[15px]",
                    values.spamLevel === lvl ? "bg-cyan text-white" : "bg-[var(--a-btn)] hover:bg-[var(--a-btn-hover)]",
                  )}
                >
                  {SPAM_COPY[lvl].label}
                </button>
              ))}
            </div>
            <p className="text-ink/70 mt-[12px] text-[15px]">{SPAM_COPY[values.spamLevel].hint}</p>
          </fieldset>
        </div>
      </Section>

      <Section id="account" icon={ShieldCheck} title="Account & security" description="Your admin sign-in and maintenance utilities.">
        <div className="well flex flex-wrap items-center justify-between gap-[15px] p-[20px]">
          <div className="flex items-center gap-[15px]">
            <span className="icon-tile">
              <User size={20} weight="duotone" aria-hidden />
            </span>
            <div>
              <p className="meta uppercase">Signed in as</p>
              <p className="text-[18px] break-all">{email}</p>
            </div>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              className="text-ink flex cursor-pointer items-center gap-[8px] rounded-[8px] bg-[var(--a-btn)] px-[16px] py-[10px] text-[14px] hover:bg-[var(--a-btn-hover)]"
            >
              <SignOut size={18} aria-hidden /> Sign out
            </button>
          </form>
        </div>

        <div className="mt-[20px] rounded-[12px] border border-[color-mix(in_srgb,var(--color-magenta)_40%,transparent)] bg-[color-mix(in_srgb,var(--color-magenta)_8%,transparent)] p-[20px]">
          <p className="text-magenta mono flex items-center gap-[8px] text-[13px] uppercase">
            <Warning size={18} aria-hidden /> Maintenance utilities
          </p>
          <div className="mt-[15px] grid gap-[20px] md:grid-cols-2">
            <div className="flex items-center justify-between gap-[15px]">
              <div>
                <p className="text-[17px]">Refresh site cache</p>
                <p className="text-ink/70 text-[14px]">Re-read projects, posts and services from the database.</p>
              </div>
              <button
                type="button"
                disabled={tool}
                onClick={() => runTool(async () => (await purgeSiteCache(), "Site cache cleared."))}
                className="bg-[var(--a-btn)] hover:bg-[var(--a-btn-hover)] text-ink mono shrink-0 cursor-pointer rounded-[8px] px-[16px] py-[10px] text-[14px] disabled:opacity-45"
              >
                Clear cache
              </button>
            </div>
            <div className="flex items-center justify-between gap-[15px]">
              <div>
                <p className="text-[17px]">Export portfolio data</p>
                <p className="text-ink/70 text-[14px]">Download projects, posts and services as JSON.</p>
              </div>
              <button
                type="button"
                disabled={tool}
                onClick={() => runTool(download)}
                className="bg-[var(--a-btn)] hover:bg-[var(--a-btn-hover)] text-ink mono flex shrink-0 cursor-pointer items-center gap-[6px] rounded-[8px] px-[16px] py-[10px] text-[14px] disabled:opacity-45"
              >
                <Database size={16} aria-hidden /> Download
              </button>
            </div>
          </div>
        </div>
      </Section>

      <div className="bg-paper/90 sticky bottom-[20px] z-10 flex flex-wrap items-center justify-end gap-[15px] rounded-[12px] p-[12px] shadow-lg backdrop-blur">
        <p role="status" className={clsx("mono mr-auto text-[13px]", message && !message.ok && "text-magenta")}>
          {message?.text ??
            (dirty ? "Unsaved changes." : savedAt ? `Last saved at ${savedAt}.` : "All changes saved.")}
        </p>
        <button
          type="button"
          onClick={discard}
          disabled={!dirty || saving}
          className="bg-[var(--a-btn)] hover:bg-[var(--a-btn-hover)] text-ink cursor-pointer rounded-[8px] px-[20px] py-[12px] text-[15px] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Discard
        </button>
        <button
          type="button"
          onClick={save}
          disabled={!dirty || saving || missingTable}
          className="bg-cyan cursor-pointer rounded-[8px] px-[22px] py-[12px] text-[15px] text-white hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </div>
  );
}
