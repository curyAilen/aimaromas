import Link from "next/link";
import { connection } from "next/server";
import { ensureSchema } from "@/lib/schema";
import { getSettings, PUBLIC_SETTING_KEYS } from "@/lib/settings";
import { DEFAULT_SETTINGS } from "@/lib/settings-defaults";
import { buildWhatsAppUrl, formatCurrency } from "@/lib/whatsapp";

/** Pie de la tienda. Los textos salen de Admin → Configuración; lo vacío no se muestra. */
export async function PublicFooter() {
    await connection(); // los datos se leen en cada visita, no al compilar

    let settings: Record<keyof typeof DEFAULT_SETTINGS, string> = { ...DEFAULT_SETTINGS };
    try {
        await ensureSchema();
        settings = await getSettings(PUBLIC_SETTING_KEYS);
    } catch (error) {
        console.error("Error cargando los datos del pie:", error);
    }

    const freeFrom = Number(settings.free_shipping_threshold);
    const shipping = [
        settings.shipping_info,
        `Envío gratis en CABA desde ${formatCurrency(freeFrom)}.`,
    ]
        .filter(Boolean)
        .join("\n");

    const info = [
        { title: "Envíos", text: shipping },
        { title: "Retiro", text: settings.pickup_info },
        { title: "Formas de pago", text: settings.payment_methods },
        { title: "Demora de los productos a pedido", text: settings.lead_time },
        { title: "Cambios y devoluciones", text: settings.returns_info },
    ].filter((block) => block.text);

    const whatsappUrl = buildWhatsAppUrl(
        "Hola! Tengo una consulta sobre la tienda.",
        settings.whatsapp_number
    );

    return (
        <footer className="bg-white border-t border-gray-100">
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

                {info.map((block) => (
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
                        {settings.instagram && (
                            <li>
                                <a
                                    href={`https://www.instagram.com/${settings.instagram}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-block py-1 underline underline-offset-4 hover:text-accent-pink transition-colors"
                                >
                                    Instagram @{settings.instagram}
                                </a>
                            </li>
                        )}
                    </ul>
                </div>
            </div>
        </footer>
    );
}
