import type { ReactNode } from "react";

export const authInputClass =
    "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-accent-pink/50 focus:ring-2 focus:ring-accent-pink/10 transition-all";

export const authButtonClass =
    "w-full bg-gradient-main text-white rounded-full px-6 py-3 text-base font-medium hover:opacity-90 transition-all active:scale-95 disabled:opacity-50";

/** Tarjeta con el logo que comparten las pantallas de ingreso y recupero. */
export function AuthCard({
    title,
    subtitle,
    children,
}: {
    title: string;
    subtitle: string;
    children: ReactNode;
}) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-soft p-4">
            <div className="bg-white rounded-3xl shadow-popup p-8 w-full max-w-md border border-gray-100/50">
                <div className="flex items-center justify-center gap-2 mb-8">
                    <div className="w-10 h-10 rounded-xl bg-gradient-main flex items-center justify-center">
                        <span className="text-white font-bold">A</span>
                    </div>
                    <span className="text-2xl font-bold text-text-primary">AIMA Aromas</span>
                </div>

                <h1 className="text-2xl font-bold text-text-primary text-center mb-2">{title}</h1>
                <p className="text-sm text-text-secondary text-center mb-6">{subtitle}</p>

                {children}
            </div>
        </div>
    );
}

export function AuthError({ children }: { children: ReactNode }) {
    return (
        <div
            role="alert"
            className="bg-red-50 border border-red-100 text-red-600 text-xs rounded-xl px-4 py-2.5"
        >
            {children}
        </div>
    );
}
