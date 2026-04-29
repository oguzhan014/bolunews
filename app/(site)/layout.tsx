import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { BreakingTicker } from "@/components/layout/breaking-ticker";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <BreakingTicker />
      <main className="min-h-screen">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
