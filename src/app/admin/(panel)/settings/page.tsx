import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { requireAdmin } from "@/lib/auth";
import { siteUrl } from "@/lib/media";
import { getSiteSettings } from "@/lib/queries/settings";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const [{ user }, { settings, missingTable }] = await Promise.all([requireAdmin(), getSiteSettings()]);
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const storageHost = supabaseUrl ? new URL(supabaseUrl).host : "";
  // Empty fields fall back to the signed-in admin's email so the form starts useful.
  const initial = {
    ...settings,
    contactEmail: settings.contactEmail || (user.email ?? ""),
    forwardEmail: settings.forwardEmail || (user.email ?? ""),
  };

  return (
    <div className="flex flex-col gap-[30px] pt-[15px]">
      <header className="flex max-w-[860px] flex-col gap-[10px]">
        <p className="eyebrow">
          01 / Configuration <span className="dot-live" /> Studio preferences
        </p>
        <h1 className="text-[32px] leading-[38px] md:text-[44px] md:leading-[48px]">Settings</h1>
        <p className="text-ink/75 text-[17px] leading-[26px]">
          Manage the studio profile, quote routing and account tools.
        </p>
      </header>
      <SettingsForm
        initial={initial}
        missingTable={missingTable}
        email={user.email ?? ""}
        siteUrl={siteUrl()}
        storageHost={storageHost}
      />
    </div>
  );
}
