"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

const pathSchema = z
  .string()
  .min(1)
  .max(300)
  .refine((p) => !p.startsWith("/") && !p.split("/").includes(".."), "Invalid path.");

export async function deleteMedia(path: string): Promise<{ ok: boolean; message?: string }> {
  const { supabase } = await requireAdmin();
  const parsed = pathSchema.safeParse(path);
  if (!parsed.success) return { ok: false, message: "Invalid path." };
  const { error } = await supabase.storage.from("media").remove([parsed.data]);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/admin/media");
  return { ok: true };
}
