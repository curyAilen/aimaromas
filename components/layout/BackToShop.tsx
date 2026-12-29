"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";

let current = "";
let previous = "";

/** Recuerda la pantalla anterior. Va una sola vez, en el layout de la tienda. */
export function NavigationMemory() {
    const pathname = usePathname();
    useEffect(() => {
        if (pathname === current) return;
        previous = current;
        current = pathname;
    }, [pathname]);
    return null;
}

/**
 * "Volver" de la ficha de producto. Si se llegó desde la portada o la lista vuelve
 * exactamente ahí (instalada en el iPhone, la app no tiene botón de atrás);
 * si se entró directo al producto, lleva a la portada.
 */
export function BackToShop() {
    const router = useRouter();
    return (
        <Link
            href="/"
            onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                if (previous !== "/" && previous !== "/productos") return;
                e.preventDefault();
                router.back();
            }}
            className="inline-flex items-center gap-2 min-h-11 md:min-h-0 text-sm text-text-secondary hover:text-accent-pink transition-colors"
        >
            <ArrowLeft className="w-4 h-4" />
            Volver a la tienda
        </Link>
    );
}
