"use client";

import { LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isNavActive, useAdminNav, useLogout } from "./admin-nav";

/** Menú lateral del panel. En el celular lo reemplaza AdminTabBar. */
export function Sidebar() {
    const pathname = usePathname();
    const navItems = useAdminNav();
    const handleLogout = useLogout();

    return (
        <aside className="hidden lg:flex w-64 flex-none min-h-screen bg-white border-r border-gray-100 flex-col">
            {/* Logo */}
            <Link href="/admin" className="p-6 flex items-center gap-2">
                <img
                    src="/logo.png"
                    alt="AIMA Aromas"
                    className="w-8 h-8 rounded-lg object-cover"
                    onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                    }}
                />
                <div className="flex flex-col leading-tight">
                    <span className="text-lg font-bold text-text-primary">
                        AIMA Aromas
                    </span>
                    <span className="text-[10px] text-text-secondary">
                        Panel de administración
                    </span>
                </div>
            </Link>

            {/* Nav */}
            <nav className="flex-1 px-3 space-y-1">
                {navItems.map((item) => {
                    const isActive = isNavActive(item.href, pathname);
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
                                isActive
                                    ? "bg-gradient-main text-white shadow-md shadow-accent-pink/20"
                                    : "text-text-secondary hover:bg-gray-50 hover:text-text-primary"
                            )}
                        >
                            <Icon className="w-4 h-4" />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            {/* Logout */}
            <div className="p-3 border-t border-gray-100">
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-all w-full"
                >
                    <LogOut className="w-4 h-4" />
                    Cerrar sesión
                </button>
            </div>
        </aside>
    );
}