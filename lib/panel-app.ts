import type { Metadata } from "next";

/** El panel se instala en el celular como una app aparte de la tienda, con su propio ícono. */
export const PANEL_APP: Pick<Metadata, "applicationName" | "manifest" | "appleWebApp" | "icons"> = {
    applicationName: "AIMA Panel",
    manifest: "/panel.webmanifest",
    appleWebApp: { capable: true, title: "AIMA Panel", statusBarStyle: "default" },
    icons: { apple: "/icons/panel-apple-touch-icon.png" },
};
