import { cache } from "react";
import { forbidden, redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Signed-in admin for this request; redirects to login or renders the 403 page otherwise. */
export const requireAdmin = cache(async () => {
  // supabase-js reads Date.now() while validating the session; opt into request-time rendering first.
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) forbidden();

  return { supabase, user };
});
