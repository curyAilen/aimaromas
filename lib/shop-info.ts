import { connection } from "next/server";
import { ensureSchema } from "@/lib/schema";
import { getSettings, PUBLIC_SETTING_KEYS } from "@/lib/settings";
import { DEFAULT_SETTINGS } from "@/lib/settings-defaults";
import { buildWhatsAppUrl, formatCurrency } from "@/lib/whatsapp";

/** Datos de compra y contacto para el pie de página y la pantalla de Ayuda. */
export async function getShopInfo() {
    await connection(); // los datos se leen en cada visita, no al compilar

    let settings: Record<keyof typeof DEFAULT_SETTINGS, string> = { ...DEFAULT_SETTINGS };
    try {
        await ensureSchema();
        settings = await getSettings(PUBLIC_SETTING_KEYS);
    } catch (error) {
        console.error("Error cargando los datos de la tienda:", error);
    }

    const freeFrom = Number(settings.free_shipping_threshold);
    const shipping = [
        settings.shipping_info,
        `Envío gratis en CABA desde ${formatCurrency(freeFrom)}.`,
    ]
        .filter(Boolean)
        .join("\n");

    return {
        // Lo que está vacío en Admin → Configuración no se muestra
        blocks: [
            { title: "Envíos", text: shipping },
            { title: "Retiro", text: settings.pickup_info },
            { title: "Formas de pago", text: settings.payment_methods },
            { title: "Demora de los productos a pedido", text: settings.lead_time },
            { title: "Cambios y devoluciones", text: settings.returns_info },
        ].filter((block) => block.text),
        instagram: settings.instagram,
        whatsappUrl: buildWhatsAppUrl(
            "Hola! Tengo una consulta sobre la tienda.",
            settings.whatsapp_number
        ),
    };
}
