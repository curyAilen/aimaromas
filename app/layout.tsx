import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { getSiteUrl } from "@/lib/slug";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "AIMA Aromas | Velas de soja, wax melts y jabones artesanales",
    template: "%s | AIMA Aromas",
  },
  description:
    "Velas de soja, wax melts y jabones artesanales hechos a mano en Argentina. Armá tu pedido y enviálo por WhatsApp.",
  applicationName: "AIMA Aromas",
  appleWebApp: { capable: true, title: "AIMA", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  icons: { apple: "/icons/apple-touch-icon.png" },
  openGraph: {
    type: "website",
    siteName: "AIMA Aromas",
    locale: "es_AR",
    images: [{ url: "/logo.png", width: 963, height: 962, alt: "AIMA Aromas" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#1A1A1A",
  viewportFit: "cover", // para respetar los bordes de los celulares sin botones
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={jakarta.variable}>
      <body>{children}</body>
    </html>
  );
}