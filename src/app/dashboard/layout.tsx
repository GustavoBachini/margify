import { Suspense } from "react";
import { Sidebar } from "@/components/ui/sidebar";
import { PageTitle } from "@/components/page-title";
import { AppDataBoot } from "@/components/app-data-boot";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-graphite md:pl-[264px]">
      <Suspense fallback={null}>
        <Sidebar />
      </Suspense>
      <main className="px-4 py-8 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-6">
          <PageTitle />
          <AppDataBoot>{children}</AppDataBoot>
        </div>
      </main>
    </div>
  );
}
