/**
 * app/bh-studio/layout.tsx
 * Admin Panel Shell — Light Mode, Sharp Design
 * Sol Sidebar + Üst Header + İçerik Alanı
 */

import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminHeader }  from "@/components/admin/admin-header";
import { Toaster } from "react-hot-toast";

export const metadata = {
  title: { default: "BH Studio", template: "%s | BH Studio" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  /* Sunucu taraflı koruma (middleware'e ek olarak) */
  if (!session?.user) redirect("/giris?callbackUrl=/bh-studio");
  const role = (session.user as any).role;
  if (role !== "ADMIN" && role !== "EDITOR") redirect("/");

  const pendingCommentsCount = await prisma.comment.count({
    where: { status: "PENDING" }
  });

  return (
    <div className="h-screen bg-gray-50 overflow-hidden flex" id="admin-shell">

      {/* Sol Sidebar — Tamamen sabit, kendi içinde scroll */}
      <div className="w-56 flex-shrink-0 h-screen overflow-y-auto border-r border-gray-200 bg-white fixed left-0 top-0 z-30">
        <AdminSidebar userRole={role} userName={session.user.name ?? "Editör"} pendingComments={pendingCommentsCount} />
      </div>

      {/* Sağ: Header + İçerik — sidebar genişliği kadar margin, kendi scroll */}
      <div className="flex-1 flex flex-col min-w-0 ml-56 h-screen overflow-hidden">
        {/* Header — sabit kalır */}
        <div className="flex-shrink-0 sticky top-0 z-20">
          <AdminHeader userName={session.user.name ?? "Editör"} userRole={role} />
        </div>

        {/* İçerik — sadece bu alan scroll eder */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>

      {/* Toast bildirimleri */}
      <Toaster
        position="top-right"
        toastOptions={{
          style: { fontSize: "13px", fontWeight: "600" },
          success: { iconTheme: { primary: "#16a34a", secondary: "#fff" } },
          error:   { iconTheme: { primary: "#c0001e", secondary: "#fff" } },
        }}
      />
    </div>
  );
}
