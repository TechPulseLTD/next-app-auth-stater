
"use client";

import { SiteHeader } from '@/components/sidebar/site-header'

export default function DashboardPage() {
  return (
    <main className="space-y-8 min-h-screen">
      <SiteHeader title="Dashboard" />
       <div className="flex flex-1 flex-col gap-4 p-4">
          <div className="grid auto-rows-min gap-4 md:grid-cols-3">
            <div className="aspect-video rounded-xl bg-primary/20" />
            <div className="aspect-video rounded-xl bg-primary/20 " />
            <div className="aspect-video rounded-xl bg-primary/20" />
          </div>
          <div className="bg-primary/20 min-h-min flex-1 rounded-xl md:min-h-[100vh]" />
        </div>
    </main>
  );
}
