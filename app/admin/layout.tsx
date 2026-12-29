import type { Metadata, Viewport } from "next";
import { AdminTabBar } from "@/components/layout/AdminTabBar";
import { ServiceWorker } from "@/components/layout/ServiceWorker";
import { PANEL_APP } from "@/lib/panel-app";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { WhatsAppConfig } from "@/components/layout/WhatsAppConfig";

export const metadata: Metadata = {
    title: "Panel de administración",
    description:
        "Gestión de pedidos, clientas, catálogo, revendedoras y estadísticas de AIMA Aromas.",
    // El panel es privado: que Google no lo indexe
    robots: { index: false, follow: false },
    ...PANEL_APP,
};

export const viewport: Viewport = { themeColor: "#F7F7F9", viewportFit: "cover" };

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="panel min-h-screen bg-bg-main">
            <ServiceWorker />
            <WhatsAppConfig />
            <div className="flex">
                <Sidebar />
                <main className="flex-1 min-w-0 min-h-screen">
                    <Header />
                    <div className="px-4 pt-2 pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:px-6 md:pt-6 lg:pb-6">
                        {children}
                    </div>
                </main>
            </div>
            <AdminTabBar />
        </div>
    );
}
