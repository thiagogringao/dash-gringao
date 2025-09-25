'use client';

import { usePathname } from "next/navigation";
import { QueryProvider } from "@/providers/query-provider";
import { Sidebar } from "@/components/layout/sidebar";

interface ClientLayoutProps {
  children: React.ReactNode;
}

export function ClientLayout({ children }: ClientLayoutProps) {
  const pathname = usePathname();
  const shouldShowSidebar = pathname !== '/dashboard-rapido';

  return (
    <QueryProvider>
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar condicional - não mostra na rota /dashboard-rapido */}
        {shouldShowSidebar && <Sidebar />}

        {/* Área de conteúdo principal */}
        <main className="flex-1 overflow-y-auto bg-gray-50">
          <div className="h-full">
            {children}
          </div>
        </main>
      </div>
    </QueryProvider>
  );
}