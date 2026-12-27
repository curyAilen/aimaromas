"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle, ShoppingBag } from "lucide-react";
import { formatCurrency } from "@/lib/whatsapp";
import { readPlacedOrder, type PlacedOrder } from "@/lib/placed-order";

const noSubscribe = () => () => {};

export function OrderReceived() {
    // undefined mientras se arma en el servidor, null si no hay pedido guardado
    const raw = useSyncExternalStore<string | null | undefined>(
        noSubscribe,
        readPlacedOrder,
        () => undefined
    );

    if (raw === undefined) return null;

    if (raw === null) {
        return (
            <div className="max-w-3xl mx-auto px-4 py-16 text-center">
                <div className="w-20 h-20 rounded-full bg-gradient-soft flex items-center justify-center mx-auto mb-4">
                    <ShoppingBag className="w-8 h-8 text-accent-pink" />
                </div>
                <h1 className="text-2xl font-bold text-text-primary mb-6">
                    No hay un pedido reciente para mostrar
                </h1>
                <Link
                    href="/"
                    className="inline-block bg-gradient-main text-white rounded-full px-6 py-3 text-sm font-medium hover:opacity-90 transition-all active:scale-95"
                >
                    Ir a la tienda
                </Link>
            </div>
        );
    }

    const order = JSON.parse(raw) as PlacedOrder;

    return (
        <div className="max-w-xl mx-auto px-4 py-8 md:py-12 space-y-6">
            <div className="text-center">
                <CheckCircle2 className="w-14 h-14 text-green-600 mx-auto mb-4" />
                <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
                    ¡Recibimos tu pedido!
                </h1>
                <p className="text-sm text-text-secondary mt-2">
                    Es el pedido <b className="text-text-primary">#{order.id_order}</b>. Envianos el
                    mensaje por WhatsApp para coordinar el pago y la entrega.
                </p>
            </div>

            <div className="space-y-2">
                <a
                    href={order.whatsapp_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 bg-green-700 text-white rounded-full px-6 py-4 text-base font-semibold hover:bg-green-800 transition-all active:scale-95"
                >
                    <MessageCircle className="w-5 h-5" />
                    Enviar pedido por WhatsApp
                </a>
                <p className="text-xs text-text-secondary text-center">
                    Si ya lo enviaste, no hace falta que lo mandes de nuevo.
                </p>
            </div>

            <div className="bg-white rounded-3xl shadow-card border border-gray-100/50 p-6 space-y-4">
                <h2 className="text-base font-semibold text-text-primary">Resumen</h2>
                <ul className="space-y-3">
                    {order.items.map((item, i) => (
                        <li key={i} className="flex items-start justify-between gap-4 text-sm">
                            <span className="text-text-primary">
                                {item.quantity}x {item.product_name}
                                {item.variant_scent && (
                                    <span className="block text-xs text-text-secondary">
                                        {item.variant_scent}
                                    </span>
                                )}
                            </span>
                            <span className="font-semibold text-text-primary whitespace-nowrap">
                                {formatCurrency(item.subtotal)}
                            </span>
                        </li>
                    ))}
                </ul>
                <div className="pt-3 border-t border-gray-100 space-y-2">
                    {order.requires_delivery && (
                        <div className="flex justify-between text-sm">
                            <span className="text-text-secondary">Envío</span>
                            <span className="font-semibold text-text-primary">
                                {order.delivery_cost > 0
                                    ? formatCurrency(order.delivery_cost)
                                    : "Gratis"}
                            </span>
                        </div>
                    )}
                    <div className="flex items-center justify-between">
                        <span className="text-base font-semibold text-text-primary">Total</span>
                        <span className="text-xl font-bold text-accent-pink">
                            {formatCurrency(order.total)}
                        </span>
                    </div>
                </div>
            </div>

            <Link
                href="/"
                className="block text-center text-sm text-text-secondary hover:text-accent-pink transition-colors"
            >
                Volver a la tienda
            </Link>
        </div>
    );
}
