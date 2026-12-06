import type { Metadata } from "next";
import Link from "next/link";
import { StudioSettings } from "@/components/admin/StudioSettings";
import { getCompanyDraft } from "@/lib/actions/company";
import { requireStudioViewer } from "@/lib/auth";
import { siteUrl } from "@/lib/media";

export const metadata: Metadata = { title: "Website and account settings" };
export const instant = false;

export default async function WebsiteSettingsPage() {
  const [viewer, draft] = await Promise.all([
    requireStudioViewer(),
    getCompanyDraft(),
  ]);
  return (
    <div className="flex flex-col gap-[30px] pt-[15px]">
      <Link href="/admin/settings" className="text-cyan-700">
        ← Settings
      </Link>
      <h1 className="text-[32px] leading-[38px] md:text-[44px] md:leading-[48px]">
        Website and account settings
      </h1>
      <StudioSettings
        initial={draft}
        email={viewer.email}
        websiteUrl={siteUrl()}
        configured={Boolean(
          process.env.NEXT_PUBLIC_SUPABASE_URL &&
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        )}
      />
    </div>
  );
}
