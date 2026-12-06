import { isLocalStudioPreview } from "@/lib/studio-preview";
import { requireAdmin } from "@/lib/auth";
import { defaultSettings, settingsSchema, type SiteSettings } from "@/lib/validation/settings";

export type SettingsResult = {
  settings: SiteSettings;
  updatedAt: string | null;
  /** True while migration 0005 has not been applied, so saving is not possible yet. */
  missingTable: boolean;
};

export async function getSiteSettings(): Promise<SettingsResult> {
  if (await isLocalStudioPreview()) return { settings: defaultSettings, updatedAt: null, missingTable: false };
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("site_settings")
    .select("content, updated_at")
    .eq("id", "main")
    .maybeSingle();
  if (error) {
    if (["42P01", "PGRST205"].includes(error.code)) {
      return { settings: defaultSettings, updatedAt: null, missingTable: true };
    }
    throw error;
  }
  const parsed = data ? settingsSchema.safeParse({ ...defaultSettings, ...(data.content as object) }) : null;
  return {
    settings: parsed?.success ? parsed.data : defaultSettings,
    updatedAt: data?.updated_at ?? null,
    missingTable: false,
  };
}
