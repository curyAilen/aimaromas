/**
 * Valores por defecto de la configuración. Son el ÚNICO lugar del código con
 * estos números. Se cargan en la base la primera vez (ver lib/schema.ts) y desde
 * ahí se editan en Admin → Configuración.
 * Este archivo no usa la base de datos, así que también se puede importar desde el navegador.
 */
export const DEFAULT_SETTINGS = {
    free_shipping_threshold: "80000",
    delivery_cost: "5000",
    whatsapp_number: "5491173735090",
    order_notification_email: "cury.ailena@gmail.com",
    // Información de compra: vacía = no se muestra en la tienda
    lead_time: "entre 3 y 5 días hábiles, según el stock y la cantidad de productos",
    payment_methods: "",
    shipping_info:
        "CABA: el costo es el que marca la app de Uber Envíos. Fuera de CABA e interior del país: consultanos.",
    pickup_info: "Lo coordinamos con vos por WhatsApp.",
    returns_info:
        "Tenés 10 días corridos desde que recibís tu compra para arrepentirte, sin dar motivos y sin pagar la devolución. Si algo llegó dañado o equivocado, escribinos por WhatsApp con foto y video.",
    instagram: "aima_aromas",
} as const;

export type SettingKey = keyof typeof DEFAULT_SETTINGS;

/** Textos opcionales de la tienda y largo máximo de cada uno. */
export const SHOP_INFO_KEYS = [
    "lead_time",
    "payment_methods",
    "shipping_info",
    "pickup_info",
    "returns_info",
] as const satisfies readonly SettingKey[];
export const SHOP_INFO_MAX_LENGTH = 240;
