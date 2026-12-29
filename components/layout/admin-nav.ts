"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    BarChart3,
    Cake,
    LayoutDashboard,
    Package,
    Settings,
    ShoppingCart,
    Store,
    Undo2,
    Users,
    type LucideIcon,
} from "lucide-react";

export interface AdminNavItem {
    href: string;
    label: string;
    icon: LucideIcon;
    /** Solo la ve quien tiene rol CEO */
    ceoOnly?: boolean;
}

/** Secciones del panel: las usan el menú lateral (compu) y la barra de abajo (celular). */
export const ADMIN_NAV: AdminNavItem[] = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/pedidos", label: "Pedidos", icon: ShoppingCart },
    { href: "/admin/arrepentimientos", label: "Arrepentimientos", icon: Undo2 },
    { href: "/admin/catalogo", label: "Catálogo", icon: Package },
    { href: "/admin/clientes", label: "Clientes", icon: Users },
    { href: "/admin/revendedoras", label: "Revendedoras", icon: Store },
    { href: "/admin/cumpleanos", label: "Cumpleaños", icon: Cake },
    { href: "/admin/estadisticas", label: "Estadísticas", icon: BarChart3 },
    { href: "/admin/configuracion", label: "Configuración", icon: Settings, ceoOnly: true },
];

/** El Dashboard está activo solo en /admin; el resto, también en sus páginas internas. */
export function isNavActive(href: string, pathname: string): boolean {
    return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

/** Las secciones que puede ver la usuaria que inició sesión. */
export function useAdminNav(): AdminNavItem[] {
    const [role, setRole] = useState("");

    useEffect(() => {
        async function loadSession() {
            try {
                const res = await fetch("/api/auth/me");
                const data = await res.json();
                if (res.ok && data.user) setRole(data.user.role);
            } catch (error) {
                console.error(error);
            }
        }
        loadSession();
    }, []);

    return ADMIN_NAV.filter((item) => !item.ceoOnly || role === "CEO");
}

export function useLogout() {
    const router = useRouter();
    return async function logout() {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/admin/login");
    };
}
