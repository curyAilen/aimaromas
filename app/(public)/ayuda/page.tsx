import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, MessageCircle } from "lucide-react";
import { InstallApp } from "@/components/features/tienda/InstallApp";
import { getShopInfo } from "@/lib/shop-info";

export const metadata: Metadata = {
    title: "Ayuda",
    description: "Envíos, retiro, demoras, cambios y contacto de AIMA Aromas.",
    alternates: { canonical: "/ayuda" },
};

const ROW =
    "flex items-center justify-between gap-3 min-h-12 px-4 py-3 text-sm font-medium text-text-primary";

/** Todo lo que en la compu está en el pie de página. */
export default async function AyudaPage() {
    const { blocks, instagram, whatsappUrl } = await getShopInfo();

    return (
        <div className="max-w-xl mx-auto px-4 py-4 md:py-12 space-y-4">
            <h1 className="text-2xl md:text-3xl font-bold text-text-primary">Ayuda</h1>

            <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-green-700 text-white rounded-full px-6 py-4 text-base font-semibold hover:bg-green-800 transition-all active:scale-95"
            >
                <MessageCircle className="w-5 h-5" />
                Escribinos por WhatsApp
            </a>

            <InstallApp />

            <dl className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-100">
                <div className="p-4 space-y-1">
                    <dt className="text-sm font-semibold text-text-primary">Cómo comprar</dt>
                    <dd className="text-sm text-gray-600">
                        Sumá productos al carrito, completá tus datos y envianos el pedido por
                        WhatsApp. Ahí coordinamos todo.
                    </dd>
                </div>
                {blocks.map((block) => (
                    <div key={block.title} className="p-4 space-y-1">
                        <dt className="text-sm font-semibold text-text-primary">{block.title}</dt>
                        <dd className="text-sm text-gray-600 whitespace-pre-line break-words first-letter:uppercase">
                            {block.text}
                        </dd>
                    </div>
                ))}
            </dl>

            <nav
                aria-label="Más opciones"
                className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-100"
            >
                <Link href="/arrepentimiento" className={ROW}>
                    Botón de arrepentimiento
                    <ChevronRight className="w-4 h-4 text-gray-500" />
                </Link>
                {instagram && (
                    <a
                        href={`https://www.instagram.com/${instagram}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={ROW}
                    >
                        Instagram @{instagram}
                        <ChevronRight className="w-4 h-4 text-gray-500" />
                    </a>
                )}
                <Link href="/admin/login" className={ROW}>
                    Panel de administración
                    <ChevronRight className="w-4 h-4 text-gray-500" />
                </Link>
            </nav>
        </div>
    );
}
