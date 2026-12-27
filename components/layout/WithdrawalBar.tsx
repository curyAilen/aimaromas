import Link from "next/link";

/**
 * Botón de arrepentimiento, visible al entrar a cualquier página de la tienda
 * (Disposición 954/2025 de Defensa del Consumidor, art. 1).
 */
export function WithdrawalBar() {
    return (
        <div className="bg-text-primary text-center">
            <Link
                href="/arrepentimiento"
                className="inline-block px-4 py-2.5 text-xs font-semibold text-white underline underline-offset-4"
            >
                BOTÓN DE ARREPENTIMIENTO
            </Link>
        </div>
    );
}
