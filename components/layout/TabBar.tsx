"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleHelp, House, LayoutGrid, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart-context";

const TABS = [
    { href: "/", label: "Inicio", icon: House },
    { href: "/productos", label: "Productos", icon: LayoutGrid },
    { href: "/carrito", label: "Carrito", icon: ShoppingBag },
    { href: "/ayuda", label: "Ayuda", icon: CircleHelp },
];

/**
 * En la ficha de producto y al completar los datos no hay barra: el lugar lo
 * ocupa la acción principal, como en cualquier app de compras.
 */
export function hasTabBar(pathname: string): boolean {
    return !pathname.startsWith("/producto/") && pathname !== "/checkout";
}

/** Barra de navegación de abajo, solo en celular. */
export function TabBar() {
    const pathname = usePathname();
    const { totalItems } = useCart();

    if (!hasTabBar(pathname)) return null;

    return (
        <>
            {/* Deja lugar para que la barra no tape el final de la página */}
            <div aria-hidden="true" className="md:hidden h-[calc(4rem+env(safe-area-inset-bottom))]" />
            <nav
                aria-label="Principal"
                className="md:hidden fixed inset-x-0 bottom-0 z-30 bg-white border-t border-gray-200 pb-[env(safe-area-inset-bottom)]"
            >
                <ul className="grid grid-cols-4 h-16">
                    {TABS.map(({ href, label, icon: Icon }) => {
                        const active =
                            pathname === href ||
                            (href === "/ayuda" && pathname === "/arrepentimiento");
                        const count = href === "/carrito" ? totalItems : 0;
                        return (
                            <li key={href}>
                                <Link
                                    href={href}
                                    aria-current={active ? "page" : undefined}
                                    aria-label={
                                        count > 0
                                            ? `${label}, ${count} producto${count !== 1 ? "s" : ""}`
                                            : undefined
                                    }
                                    className={`h-full flex flex-col items-center justify-center gap-1 text-xs active:scale-95 transition-transform ${active
                                        ? "text-text-primary font-bold"
                                        : "text-gray-500 font-medium"
                                        }`}
                                >
                                    <span className="relative">
                                        <Icon
                                            className={`w-6 h-6 ${active ? "text-accent-pink" : ""}`}
                                            strokeWidth={active ? 2.4 : 2}
                                        />
                                        {count > 0 && (
                                            <span className="absolute -top-1.5 -right-3 min-w-5 h-5 px-1 rounded-full bg-text-primary text-white text-[11px] font-bold flex items-center justify-center">
                                                {count > 99 ? "99+" : count}
                                            </span>
                                        )}
                                    </span>
                                    {label}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </>
    );
}
