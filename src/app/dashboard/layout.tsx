import { Suspense } from "react";
import { Sidebar } from "@/components/ui/sidebar";
import { PageTitle } from "@/components/page-title";
import { AppDataBoot } from "@/components/app-data-boot";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-graphite md:pl-[244px]">
      <Suspense fallback={null}>
        <Sidebar />
      </Suspense>
      <main className="px-4 py-6 md:px-8 md:py-8">
        <div className="flex w-full max-w-none flex-col gap-5">
          <PageTitle />
          <AppDataBoot>{children}</AppDataBoot>
        </div>
      </main>
    </div>
  );
}
