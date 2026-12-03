"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { settingsSchema } from "@/lib/validation/settings";

export type SettingsResult =
  | { ok: true; savedAt: string }
  | { ok: false; message?: string; fieldErrors: Record<string, string> };

export async function saveSiteSettings(input: unknown): Promise<SettingsResult> {
  const { supabase } = await requireAdmin();
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
    return { ok: false, fieldErrors };
  }
  const savedAt = new Date().toISOString();
  const { error } = await supabase
    .from("site_settings")
    .upsert({ id: "main", content: parsed.data, updated_at: savedAt });
  if (error) {
    return {
      ok: false,
      fieldErrors: {},
      message: ["42P01", "PGRST205"].includes(error.code)
        ? "Apply Supabase migration 0005_site_settings.sql before saving settings."
        : error.message,
    };
  }
  revalidatePath("/admin/settings");
  return { ok: true, savedAt };
}

/** Drops cached public content so the next visit re-reads the database. */
export async function purgeSiteCache(): Promise<{ ok: true }> {
  await requireAdmin();
  for (const tag of ["projects", "posts", "services", "company-content"]) updateTag(tag);
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Portfolio content as JSON text for the browser to download. */
export async function exportPortfolio(): Promise<string> {
  const { supabase } = await requireAdmin();
  const [projects, posts, services] = await Promise.all([
    supabase.from("projects").select("*"),
    supabase.from("posts").select("*"),
    supabase.from("services").select("*"),
  ]);
  const failed = [projects, posts, services].find((r) => r.error);
  if (failed?.error) throw failed.error;
  return JSON.stringify(
    { exportedAt: new Date().toISOString(), projects: projects.data, posts: posts.data, services: services.data },
    null,
    2,
  );
}
