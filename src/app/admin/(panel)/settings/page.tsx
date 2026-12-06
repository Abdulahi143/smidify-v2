import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { requireStudioViewer } from "@/lib/auth";
import { siteUrl } from "@/lib/media";
import { getSiteSettings } from "@/lib/queries/settings";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const [viewer, { settings, missingTable }] = await Promise.all([
    requireStudioViewer(),
    getSiteSettings(),
  ]);
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const storageHost = supabaseUrl ? new URL(supabaseUrl).host : "";
  // Empty fields fall back to the signed-in admin's email so the form starts useful.
  const initial = {
    ...settings,
    contactEmail: settings.contactEmail || viewer.email,
    forwardEmail: settings.forwardEmail || viewer.email,
  };

  return (
    <div className="flex flex-col gap-[30px] pt-[15px]">
      <header className="flex max-w-[860px] flex-col gap-[10px]">
        <p className="eyebrow">
          01 / Configuration <span className="dot-live" /> Studio preferences
        </p>
        <h1 className="text-[32px] leading-[38px] md:text-[44px] md:leading-[48px]">
          Settings
        </h1>
        <p className="text-ink/75 text-[17px] leading-[26px]">
          Manage the studio profile, quote routing and account tools.
        </p>
      </header>
      <fieldset disabled={viewer.preview} className="min-w-0">
        <SettingsForm
          initial={initial}
          missingTable={missingTable}
          email={viewer.email}
          siteUrl={siteUrl()}
          storageHost={storageHost}
        />
      </fieldset>
    </div>
  );
}
