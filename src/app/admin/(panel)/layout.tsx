import type { Metadata } from "next";
import { Suspense } from "react";
import { Sidebar, TopBar } from "@/components/admin";
import { requireAdmin } from "@/lib/auth";
import { getAdminCounts } from "@/lib/queries/admin";
import { AdminRoot } from "@/components/admin/AdminRoot";
import "../admin.css";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s — Smidify admin" },
  robots: { index: false },
};

async function Shell({ children }: { children: React.ReactNode }) {
  const [{ user }, counts] = await Promise.all([requireAdmin(), getAdminCounts()]);
  return (
    <AdminRoot>
      <div className="mx-auto grid max-w-[1760px] md:grid-cols-[320px_1fr]">
        <Sidebar counts={counts} email={user.email ?? ""} />
        <div className="min-w-0 px-4 pb-[60px] md:px-[30px]">
          <TopBar />
          {children}
        </div>
      </div>
    </AdminRoot>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
