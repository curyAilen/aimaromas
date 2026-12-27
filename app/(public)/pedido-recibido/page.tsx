import type { Metadata } from "next";
import { OrderReceived } from "@/components/features/tienda/OrderReceived";

export const metadata: Metadata = {
    title: "Pedido recibido",
    robots: { index: false },
};

export default function PedidoRecibidoPage() {
    return <OrderReceived />;
}
