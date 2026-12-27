/**
 * Envíos de la tienda:
 * - CABA: lo que marque la app de Uber Envíos; gratis desde el monto configurado.
 * - Fuera de CABA e interior: se consulta.
 * Salvo que sea gratis, el costo se acuerda por WhatsApp y no se suma al total.
 */
export type DeliveryZone = "caba" | "other";

export function isFreeShipping(zone: DeliveryZone, subtotal: number, freeFrom: number): boolean {
    return zone === "caba" && subtotal >= freeFrom;
}

/** Texto del envío para el resumen, el mensaje de WhatsApp y el aviso por mail. */
export function shippingLabel(zone: DeliveryZone, free: boolean): string {
    if (free) return "gratis (CABA)";
    return zone === "caba" ? "a confirmar, según Uber Envíos (CABA)" : "a consultar (fuera de CABA)";
}

/** "Total sin envío" mientras el costo del envío esté por acordarse. */
export function totalLabel(shipping: string | null | undefined): string {
    return shipping && !shipping.startsWith("gratis") ? "Total sin envío" : "Total";
}
