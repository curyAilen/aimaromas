import Link from "next/link";
import type { ReactNode } from "react";

interface MobileRowProps {
    title: ReactNode;
    subtitle?: ReactNode;
    /** Dato principal a la derecha (por ejemplo, el total) */
    value?: ReactNode;
    /** Etiquetas de estado */
    badges?: ReactNode;
    /** Si está, tocar el renglón abre esa página */
    href?: string;
    /** Botones o campos, fuera del enlace */
    children?: ReactNode;
}

/** Un renglón de las listas del panel en el celular, donde las tablas no entran. */
export function MobileRow({ title, subtitle, value, badges, href, children }: MobileRowProps) {
    const content = (
        <>
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-text-primary break-words">{title}</p>
                    {subtitle && <p className="text-xs text-gray-500 mt-0.5 break-words">{subtitle}</p>}
                </div>
                {value && (
                    <div className="flex-none text-right text-sm font-bold text-text-primary">{value}</div>
                )}
            </div>
            {badges && <div className="flex flex-wrap gap-1.5 mt-2">{badges}</div>}
        </>
    );

    return (
        <li className="p-4 border-b border-gray-100 last:border-0">
            {href ? (
                <Link href={href} className="block -m-4 p-4 active:bg-gray-50">
                    {content}
                </Link>
            ) : (
                content
            )}
            {children && <div className="mt-3">{children}</div>}
        </li>
    );
}

const TONES = {
    green: "text-green-700 bg-green-100",
    orange: "text-orange-700 bg-orange-100",
    yellow: "text-yellow-700 bg-yellow-100",
    purple: "text-purple-700 bg-purple-100",
    gray: "text-gray-600 bg-gray-100",
};

export function RowBadge({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
    return (
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${TONES[tone]}`}>
            {children}
        </span>
    );
}
