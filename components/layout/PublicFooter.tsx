import Link from "next/link";
import { getShopInfo } from "@/lib/shop-info";

/** Pie de la tienda. Los textos salen de Admin → Configuración; lo vacío no se muestra.
 * En el celular no aparece: la misma información está en la pantalla de Ayuda. */
export async function PublicFooter() {
    const { blocks, instagram, whatsappUrl } = await getShopInfo();

    return (
        <footer className="hidden md:block bg-white border-t border-gray-100">
            <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
                <div className="space-y-2">
                    <p className="text-base font-bold text-text-primary">AIMA Aromas</p>
                    <p className="text-text-secondary">
                        Velas de soja, wax melts y jabones hechos a mano en Argentina.
                    </p>
                </div>

                <div className="space-y-2">
                    <h2 className="font-semibold text-text-primary">Cómo comprar</h2>
                    <ol className="list-decimal pl-4 space-y-1 text-text-secondary">
                        <li>Sumá productos al carrito.</li>
                        <li>Completá tus datos.</li>
                        <li>Envianos el pedido por WhatsApp y coordinamos.</li>
                    </ol>
                </div>

                {blocks.map((block) => (
                    <div key={block.title} className="space-y-2">
                        <h2 className="font-semibold text-text-primary">{block.title}</h2>
                        <p className="text-text-secondary whitespace-pre-line break-words first-letter:uppercase">
                            {block.text}
                        </p>
                    </div>
                ))}

                <div className="space-y-2">
                    <h2 className="font-semibold text-text-primary">Contacto</h2>
                    <ul className="text-text-secondary">
                        <li>
                            <Link
                                href="/arrepentimiento"
                                className="inline-block py-1 underline underline-offset-4 hover:text-accent-pink transition-colors"
                            >
                                Botón de arrepentimiento
                            </Link>
                        </li>
                        <li>
                            <a
                                href={whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-block py-1 underline underline-offset-4 hover:text-accent-pink transition-colors"
                            >
                                Escribinos por WhatsApp
                            </a>
                        </li>
                        {instagram && (
                            <li>
                                <a
                                    href={`https://www.instagram.com/${instagram}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-block py-1 underline underline-offset-4 hover:text-accent-pink transition-colors"
                                >
                                    Instagram @{instagram}
                                </a>
                            </li>
                        )}
                    </ul>
                </div>
            </div>
        </footer>
    );
}
