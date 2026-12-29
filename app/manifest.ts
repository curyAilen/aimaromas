import type { MetadataRoute } from "next";

/** Datos para instalar la tienda en el celular como una app. */
export default function manifest(): MetadataRoute.Manifest {
    return {
        id: "/",
        name: "AIMA Aromas",
        short_name: "AIMA",
        description: "Velas de soja, wax melts y jabones artesanales hechos a mano en Argentina.",
        lang: "es-AR",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#C89FC9",
        theme_color: "#1A1A1A",
        categories: ["shopping"],
        icons: [
            { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
            { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
            {
                src: "/icons/icon-maskable-512.png",
                sizes: "512x512",
                type: "image/png",
                purpose: "maskable",
            },
        ],
        shortcuts: [
            { name: "Productos", url: "/productos" },
            { name: "Carrito", url: "/carrito" },
        ],
    };
}
