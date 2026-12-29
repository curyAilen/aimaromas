"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ExternalLink, House, LogOut, Menu, Package, Plus, ShoppingCart, X } from "lucide-react";
import { InstallApp } from "@/components/features/tienda/InstallApp";
import { isNavActive, useAdminNav, useLogout } from "./admin-nav";

const TABS = [
    { href: "/admin", label: "Inicio", icon: House },
    { href: "/admin/pedidos", label: "Pedidos", icon: ShoppingCart },
    { href: "/admin/catalogo", label: "Catálogo", icon: Package },
];

/** En los formularios no hay barra: el lugar lo ocupa el botón de guardar. */
function isFormPage(pathname: string): boolean {
    return /\/(nuevo|editar)(\/|$)/.test(pathname) || /^\/admin\/catalogo\/[^/]+$/.test(pathname);
}

const TAB = "h-full w-full flex flex-col items-center justify-center gap-1 text-xs active:scale-95 transition-transform";

/** Navegación del panel en el celular: barra de abajo y menú "Más". */
export function AdminTabBar() {
    const pathname = usePathname();
    // Se guarda en qué página se abrió: al navegar a otra, el menú queda cerrado solo
    const [openOn, setOpenOn] = useState<string | null>(null);
    const open = openOn === pathname;

    if (isFormPage(pathname)) return null;

    const inTabs = TABS.some((tab) => isNavActive(tab.href, pathname));

    function tab({ href, label, icon: Icon }: (typeof TABS)[number]) {
        const active = !open && isNavActive(href, pathname);
        return (
            <li key={href}>
                <Link
                    href={href}
                    onClick={() => setOpenOn(null)}
                    aria-current={active ? "page" : undefined}
                    className={`${TAB} ${active ? "text-text-primary font-bold" : "text-gray-500 font-medium"}`}
                >
                    <Icon
                        className={`w-6 h-6 ${active ? "text-accent-pink" : ""}`}
                        strokeWidth={active ? 2.4 : 2}
                    />
                    {label}
                </Link>
            </li>
        );
    }

    return (
        <>
            {open && <MoreMenu pathname={pathname} onClose={() => setOpenOn(null)} />}
            <nav
                aria-label="Principal"
                className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white border-t border-gray-200 pb-[env(safe-area-inset-bottom)]"
            >
                <ul className="grid grid-cols-5 h-16">
                    {TABS.slice(0, 2).map(tab)}
                    <li className="flex items-center justify-center">
                        <Link
                            href="/admin/pedidos/nuevo"
                            aria-label="Nuevo pedido"
                            className="w-12 h-12 rounded-full bg-gradient-main text-white flex items-center justify-center active:scale-95 transition-transform"
                        >
                            <Plus className="w-6 h-6" />
                        </Link>
                    </li>
                    {TABS.slice(2).map(tab)}
                    <li>
                        <button
                            type="button"
                            onClick={() => setOpenOn(open ? null : pathname)}
                            aria-expanded={open}
                            className={`${TAB} ${open || !inTabs ? "text-text-primary font-bold" : "text-gray-500 font-medium"}`}
                        >
                            <Menu className={`w-6 h-6 ${open || !inTabs ? "text-accent-pink" : ""}`} />
                            Más
                        </button>
                    </li>
                </ul>
            </nav>
        </>
    );
}

function MoreMenu({ pathname, onClose }: { pathname: string; onClose: () => void }) {
    const items = useAdminNav().filter((item) => !TABS.some((tab) => tab.href === item.href));
    const logout = useLogout();
    const closeRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        closeRef.current?.focus();
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="lg:hidden fixed inset-0 z-30">
            <div className="absolute inset-0 bg-black/40" onClick={onClose} />
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Más secciones"
                className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto bg-bg-main rounded-t-3xl p-4 space-y-4 pb-[calc(5rem+env(safe-area-inset-bottom))]"
            >
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-text-primary">Más secciones</h2>
                    <button
                        ref={closeRef}
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar"
                        className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center"
                    >
                        <X className="w-5 h-5 text-text-primary" />
                    </button>
                </div>

                <nav aria-label="Más secciones" className="grid grid-cols-2 gap-2">
                    {items.map(({ href, label, icon: Icon }) => (
                        <Link
                            key={href}
                            href={href}
                            onClick={onClose}
                            aria-current={isNavActive(href, pathname) ? "page" : undefined}
                            className="min-h-14 px-3 py-3 rounded-2xl bg-white border border-gray-100 aria-[current=page]:border-accent-pink flex items-center gap-2 text-sm font-semibold text-text-primary active:scale-95 transition-transform"
                        >
                            <Icon className="w-5 h-5 flex-none text-accent-pink" />
                            <span className="min-w-0 break-words">{label}</span>
                        </Link>
                    ))}
                </nav>

                <InstallApp title="Tené el panel en tu celular" icon="/icons/panel-192.png" />

                <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-100 text-sm font-medium">
                    {/* La portada redirige al panel si hay sesión: por eso se abre la lista de productos */}
                    <Link href="/productos" className="flex items-center gap-3 px-4 min-h-12 text-text-primary">
                        <ExternalLink className="w-4 h-4" />
                        Ver la tienda
                    </Link>
                    <button
                        type="button"
                        onClick={logout}
                        className="w-full flex items-center gap-3 px-4 min-h-12 text-red-600"
                    >
                        <LogOut className="w-4 h-4" />
                        Cerrar sesión
                    </button>
                </div>
            </div>
        </div>
    );
}
