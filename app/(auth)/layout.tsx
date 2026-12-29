import type { Metadata, Viewport } from "next";
import { PANEL_APP } from "@/lib/panel-app";

export const metadata: Metadata = {
    title: "Iniciar sesión",
    description: "Acceso al panel de administración de AIMA Aromas.",
    robots: { index: false, follow: false },
    ...PANEL_APP,
};

export const viewport: Viewport = { themeColor: "#F7F7F9", viewportFit: "cover" };

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <div className="panel min-h-screen bg-bg-main">{children}</div>;
}
