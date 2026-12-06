import type { Metadata } from "next";
import { Suspense } from "react";
import { Sidebar, TopBar } from "@/components/admin";
import { StudioPreview } from "@/components/admin/StudioPreview";
import { requireStudioViewer } from "@/lib/auth";
import { getAdminCounts } from "@/lib/queries/admin";
import { AdminRoot } from "@/components/admin/AdminRoot";
import "../studio.css";
import "../admin.css";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s — Smidify admin" },
  robots: { index: false },
};

async function Shell({ children }: { children: React.ReactNode }) {
  const [viewer, counts] = await Promise.all([
    requireStudioViewer(),
    getAdminCounts(),
  ]);
  return (
    <StudioPreview enabled={viewer.preview}>
      <AdminRoot>
        <a href="#studio-main" className="sr-only focus:not-sr-only">
          Skip to content
        </a>
        <div className="mx-auto grid max-w-[1760px] md:grid-cols-[320px_1fr]">
          <Sidebar counts={counts} email={viewer.email} />
          <div className="min-w-0 px-4 pb-[60px] md:px-[30px]">
            <TopBar />
            {viewer.preview && (
              <p role="status" className="well mb-4 p-3">
                Local preview · Sample data · Saving, uploads, and publishing
                are disabled.
              </p>
            )}
            <main id="studio-main" tabIndex={-1}>
              {children}
            </main>
          </div>
        </div>
      </AdminRoot>
    </StudioPreview>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
