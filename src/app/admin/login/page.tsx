import type { Metadata } from "next";
import { LoginForm } from "@/components/admin";
import { AdminBrand } from "@/components/admin/AdminBrand";
import { AdminRoot } from "@/components/admin/AdminRoot";
import "../admin.css";

export const metadata: Metadata = {
  title: "Sign in — Smidify admin",
  robots: { index: false },
};

export default function LoginPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return (
    <AdminRoot>
      <main className="mx-auto flex min-h-screen max-w-[1280px] flex-col justify-center gap-[40px] px-5 py-[84px] md:px-[72px]">
        <AdminBrand />
        <div className="panel flex max-w-[440px] flex-col gap-[30px] p-[30px]">
          <h1 className="text-[28px] leading-8 md:text-[36px] md:leading-[44px]">Admin sign in</h1>
          {configured ? <LoginForm /> : <p>Connect Supabase and add an admin account to enable sign-in.</p>}
        </div>
      </main>
    </AdminRoot>
  );
}
