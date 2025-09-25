import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard Rápido - Loja Física",
  description: "Dashboard ultra-rápido com cache HTML",
};

export default function DashboardRapidoLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="antialiased bg-gray-50">
      {/* Layout limpo SEM sidebar para evitar duplicação */}
      {children}
    </div>
  );
}