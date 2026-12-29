"use client";

import { useEffect } from "react";

/** Activa el aviso de "sin conexión" (public/sw.js). Solo en producción. */
export function ServiceWorker() {
    useEffect(() => {
        if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
        navigator.serviceWorker
            .register("/sw.js", { scope: "/", updateViaCache: "none" })
            .catch((error) => console.error("No se pudo activar el service worker:", error));
    }, []);

    return null;
}
