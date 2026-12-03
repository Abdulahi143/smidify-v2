import type { Metadata } from "next";
import { Suspense } from "react";
import { ServiceEditor } from "@/components/admin";
import { Skeleton } from "@/components/ui";
import { getAdminServices } from "@/lib/queries/admin-content";

export const metadata: Metadata = { title: "Services" };

async function ServiceList() {
  const services = await getAdminServices();
  return (
    <>
      {services.map((s) => (
        <ServiceEditor key={s.id} service={s} />
      ))}
    </>
  );
}

export default function ServicesPage() {
  return (
    <div className="flex flex-col gap-[40px]">
      <h1 className="text-[32px] leading-[38px] md:text-[44px] md:leading-[48px]">Services</h1>
      <Suspense fallback={<Skeleton className="h-[320px] w-full" />}>
        <ServiceList />
      </Suspense>
    </div>
  );
}
