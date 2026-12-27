/** Último pedido confirmado: vive solo en la pestaña de quien compró (sessionStorage). */
export interface PlacedOrder {
    id_order: number;
    total: number;
    delivery_cost: number;
    requires_delivery: boolean;
    items: {
        product_name: string;
        variant_scent: string | null;
        quantity: number;
        subtotal: number;
    }[];
    whatsapp_url: string;
}

const STORAGE_KEY = "aima_last_order";

// Copia en memoria por si el navegador no deja usar sessionStorage
let memory: string | null = null;

export function savePlacedOrder(order: PlacedOrder): void {
    memory = JSON.stringify(order);
    try {
        sessionStorage.setItem(STORAGE_KEY, memory);
    } catch (error) {
        console.error("No se pudo guardar el resumen del pedido:", error);
    }
}

/** Devuelve el texto guardado (no el objeto) para poder usarlo con useSyncExternalStore. */
export function readPlacedOrder(): string | null {
    try {
        return sessionStorage.getItem(STORAGE_KEY) ?? memory;
    } catch {
        return memory;
    }
}
