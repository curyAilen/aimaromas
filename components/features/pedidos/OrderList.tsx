"use client";

import { MobileRow, RowBadge } from "@/components/ui/MobileRow";
import { useEffect, useState } from "react";
import { usePagination } from "@/components/ui/Pagination";
import Link from "next/link";
import {
    Search,
    Plus,
    Eye,
    Trash2,
    Package,
    Calendar,
    CheckCircle2,
    Truck,
    XCircle,
    RotateCcw,
} from "lucide-react";
import { formatCurrency } from "@/lib/whatsapp";
import type { Order } from "@/lib/types";
import { CsvExportButton } from "@/components/ui/CsvExportButton";

/** Campos que la API agrega a cada pedido de la lista */
type OrderRow = Order & { reseller_name?: string | null; pays_next_month?: number };

type Preset = "mes" | "mesPasado" | "año" | "todo";

const PRESETS: { value: Preset; label: string }[] = [
    { value: "mes", label: "Mes actual" },
    { value: "mesPasado", label: "Mes pasado" },
    { value: "año", label: "Este año" },
    { value: "todo", label: "Todo" },
];

function presetRange(preset: Preset): [string, string] {
    const now = new Date();
    const day = (date: Date) => date.toISOString().slice(0, 10);
    const year = now.getFullYear();
    const month = now.getMonth();
    if (preset === "mes") return [day(new Date(year, month, 1)), day(now)];
    if (preset === "mesPasado") return [day(new Date(year, month - 1, 1)), day(new Date(year, month, 0))];
    if (preset === "año") return [day(new Date(year, 0, 1)), day(now)];
    return ["2020-01-01", day(now)];
}

export function OrderList() {
    const [orders, setOrders] = useState<OrderRow[]>([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [paymentFilter, setPaymentFilter] = useState("");
    const [loading, setLoading] = useState(true);
    const [showDates, setShowDates] = useState(false);
    const [updatingId, setUpdatingId] = useState<number | null>(null);

    const today = new Date();
    const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const [from, setFrom] = useState(firstOfMonth.toISOString().slice(0, 10));
    const [to, setTo] = useState(today.toISOString().slice(0, 10));
    // Máximo 15 pedidos por página
    const { pageItems: pagedOrders, pagination } = usePagination(orders, [
        search,
        statusFilter,
        paymentFilter,
        from,
        to,
    ]);

    async function loadOrders(query = "", status = "", payment = paymentFilter, silent = false) {
        if (!silent) setLoading(true);
        try {
            const params = new URLSearchParams();
            if (query) params.set("search", query);
            if (status) params.set("status", status);
            if (payment) params.set("payment", payment);
            params.set("from", from);
            params.set("to", to);

            const res = await fetch(`/api/orders?${params.toString()}`);
            const data = await res.json();
            setOrders(data.orders || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadOrders(search, statusFilter);
    }, [from, to]);

    useEffect(() => {
        const timer = setTimeout(() => {
            loadOrders(search, statusFilter, paymentFilter);
        }, 300);
        return () => clearTimeout(timer);
    }, [search, statusFilter, paymentFilter]);

    async function updateOrder(id: number, body: Record<string, unknown>) {
        setUpdatingId(id);
        try {
            await fetch(`/api/orders/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            // Sin "Cargando...": la lista queda donde estaba
            await loadOrders(search, statusFilter, paymentFilter, true);
        } catch (error) {
            console.error(error);
        } finally {
            setUpdatingId(null);
        }
    }

    async function handleDelete(id: number) {
        if (!confirm(`¿Eliminar el pedido #${id}?`)) return;
        try {
            await fetch(`/api/orders/${id}`, { method: "DELETE" });
            loadOrders(search, statusFilter);
        } catch (error) {
            console.error(error);
        }
    }

    function setRange(preset: Preset) {
        const [presetFrom, presetTo] = presetRange(preset);
        setFrom(presetFrom);
        setTo(presetTo);
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary">Pedidos</h1>
                    <p className="text-sm text-text-secondary mt-1">
                        {orders.length} pedido{orders.length !== 1 ? "s" : ""} en el período
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <CsvExportButton
                        label="Exportar pedidos"
                        files={[
                            { label: "Pedidos (todos los datos)", type: "pedidos" },
                        ]}
                    />
                    <Link
                        href="/admin/pedidos/nuevo"
                        className="flex items-center gap-2 bg-gradient-main text-white rounded-full px-5 py-2.5 text-sm font-medium hover:opacity-90 transition-all active:scale-95"
                    >
                        <Plus className="w-4 h-4" />
                        <span className="hidden md:inline">Nuevo pedido</span>
                        <span className="md:hidden">Nuevo</span>
                    </Link>
                </div>
            </div>

            <div className="md:bg-white md:rounded-2xl md:border md:border-gray-100 md:p-4 space-y-3">
                <div className="hidden md:flex items-center gap-2 text-xs text-text-secondary">
                    <Calendar className="w-3.5 h-3.5" />
                    <span className="font-medium">Período</span>
                </div>
                <div className="flex md:flex-wrap gap-2 overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
                    {PRESETS.map(({ value, label }) => {
                        const [presetFrom, presetTo] = presetRange(value);
                        const active = from === presetFrom && to === presetTo;
                        return (
                            <button
                                key={value}
                                onClick={() => setRange(value)}
                                aria-pressed={active}
                                className={`flex-none px-4 py-3 md:px-3 md:py-1.5 rounded-full text-xs font-medium transition-colors ${active
                                    ? "bg-text-primary text-white"
                                    : "bg-white md:bg-gray-100 text-gray-600 hover:bg-gray-200"
                                    }`}
                            >
                                {label}
                            </button>
                        );
                    })}
                    <button
                        onClick={() => setShowDates(!showDates)}
                        aria-expanded={showDates}
                        className="md:hidden flex-none flex items-center gap-1.5 px-4 py-3 rounded-full text-xs font-medium bg-white text-gray-600"
                    >
                        <Calendar className="w-3.5 h-3.5" />
                        Fechas
                    </button>
                </div>
                <div className={`${showDates ? "flex" : "hidden"} md:flex items-center gap-2`}>
                    <input type="date" aria-label="Desde" value={from} onChange={(e) => setFrom(e.target.value)} className="flex-1 md:flex-none min-w-0 px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm outline-none focus:border-accent-pink/50" />
                    <span className="text-text-secondary text-xs">hasta</span>
                    <input type="date" aria-label="Hasta" value={to} onChange={(e) => setTo(e.target.value)} className="flex-1 md:flex-none min-w-0 px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm outline-none focus:border-accent-pink/50" />
                </div>
            </div>

            <div className="grid grid-cols-2 md:flex gap-2 md:gap-3">
                <div className="relative col-span-2 md:flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cliente, teléfono o N° de pedido"
                        className="w-full pl-10 pr-4 py-2.5 bg-white rounded-xl border border-gray-100 text-sm outline-none focus:border-accent-pink/50 transition-colors"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="min-w-0 px-3 md:px-4 py-2.5 bg-white rounded-xl border border-gray-100 text-sm outline-none focus:border-accent-pink/50 transition-colors"
                >
                    <option value="">Todos los estados</option>
                    <option value="pending">Pendiente</option>
                    <option value="confirmed">Confirmado</option>
                    <option value="delivered">Entregado</option>
                    <option value="cancelled">Cancelado</option>
                </select>
                <select
                    value={paymentFilter}
                    onChange={(e) => setPaymentFilter(e.target.value)}
                    className="min-w-0 px-3 md:px-4 py-2.5 bg-white rounded-xl border border-gray-100 text-sm outline-none focus:border-accent-pink/50 transition-colors"
                >
                    <option value="">Pagos: todos</option>
                    <option value="paid">Abonados</option>
                    <option value="delivered">Entregados</option>
                    <option value="unpaid">Pendientes de pago</option>
                </select>
            </div>

            {loading ? (
                <div className="bg-white rounded-3xl shadow-card border border-gray-100/50 p-8 text-center text-text-secondary text-sm">
                    Cargando pedidos...
                </div>
            ) : orders.length === 0 ? (
                <div className="bg-white rounded-3xl shadow-card border border-gray-100/50 p-12 text-center">
                    <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-text-secondary text-sm">No hay pedidos en este período</p>
                </div>
            ) : (
                <div className="bg-white rounded-3xl shadow-card border border-gray-100/50 overflow-hidden">
                    <ul className="md:hidden">
                        {pagedOrders.map((order) => {
                            const isCancelled = order.status === "cancelled";
                            const isPaid = !!order.paid_at;
                            const isDelivered = !!order.delivered_at;
                            const isUpdating = updatingId === order.id_order;
                            const toggle = "h-11 flex-1 rounded-full border text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50";

                            return (
                                <MobileRow
                                    key={order.id_order}
                                    href={`/admin/pedidos/${order.id_order}`}
                                    title={order.client_name}
                                    subtitle={
                                        <>
                                            #{order.id_order} ·{" "}
                                            {new Date(order.createdAt).toLocaleDateString("es-AR", {
                                                day: "2-digit",
                                                month: "2-digit",
                                                year: "2-digit",
                                            })}
                                            {order.reseller_name && ` · ${order.reseller_name}`}
                                        </>
                                    }
                                    value={formatCurrency(order.total)}
                                    badges={
                                        isCancelled ? (
                                            <RowBadge tone="gray">Cancelado</RowBadge>
                                        ) : !isPaid && order.pays_next_month === 1 ? (
                                            <RowBadge tone="purple">Se cobra el mes siguiente</RowBadge>
                                        ) : undefined
                                    }
                                >
                                    {isCancelled ? (
                                        <button
                                            onClick={() => {
                                                if (confirm(`¿Reactivar el pedido #${order.id_order}?`)) {
                                                    updateOrder(order.id_order, { status: "pending" });
                                                }
                                            }}
                                            disabled={isUpdating}
                                            className={`${toggle} w-full border-gray-200 text-text-primary`}
                                        >
                                            <RotateCcw className="w-4 h-4" />
                                            Reactivar
                                        </button>
                                    ) : (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => updateOrder(order.id_order, { markPaid: !isPaid })}
                                                disabled={isUpdating}
                                                aria-pressed={isPaid}
                                                className={`${toggle} ${isPaid
                                                    ? "bg-green-100 border-green-100 text-green-800"
                                                    : "border-gray-200 text-gray-600"
                                                    }`}
                                            >
                                                <CheckCircle2 className="w-4 h-4" />
                                                {isPaid ? "Pagado" : "Sin pagar"}
                                            </button>
                                            <button
                                                onClick={() => updateOrder(order.id_order, { markDelivered: !isDelivered })}
                                                disabled={isUpdating}
                                                aria-pressed={isDelivered}
                                                className={`${toggle} ${isDelivered
                                                    ? "bg-green-100 border-green-100 text-green-800"
                                                    : "border-gray-200 text-gray-600"
                                                    }`}
                                            >
                                                <Truck className="w-4 h-4" />
                                                {isDelivered ? "Entregado" : "Sin entregar"}
                                            </button>
                                        </div>
                                    )}
                                </MobileRow>
                            );
                        })}
                    </ul>
                    <div className="hidden md:block overflow-x-auto">
                        <table className="w-full min-w-[1300px]">
                            <thead>
                                <tr className="text-left text-xs text-text-secondary border-b border-gray-100">
                                    <th className="px-4 py-3 font-medium">#</th>
                                    <th className="px-4 py-3 font-medium">Cliente</th>
                                    <th className="px-4 py-3 font-medium">Revendedora</th>
                                    <th className="px-4 py-3 font-medium">Fecha</th>
                                    <th className="px-4 py-3 font-medium">Total</th>
                                    <th className="px-4 py-3 font-medium">Estado</th>
                                    <th className="px-4 py-3 font-medium">Pago</th>
                                    <th className="px-4 py-3 font-medium">Entrega</th>
                                    <th className="px-4 py-3 font-medium text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pagedOrders.map((order: any) => {
                                    const isCancelled = order.status === "cancelled";
                                    const isPaid = !!order.paid_at;
                                    const isDelivered = !!order.delivered_at;
                                    const isUpdating = updatingId === order.id_order;

                                    return (
                                        <tr
                                            key={order.id_order}
                                            className={`border-b border-gray-50 hover:bg-gray-50/50 transition-colors ${isCancelled ? "opacity-60" : ""
                                                }`}
                                        >
                                            <td className="px-4 py-3 text-sm font-medium text-text-primary">
                                                #{order.id_order}
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="text-sm font-medium text-text-primary">
                                                    {order.client_name}
                                                </p>
                                                <p className="text-xs text-text-secondary">
                                                    {order.client_phone}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-text-secondary">
                                                {order.reseller_name || "—"}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-text-secondary whitespace-nowrap">
                                                {new Date(order.createdAt).toLocaleDateString("es-AR", {
                                                    day: "2-digit",
                                                    month: "2-digit",
                                                    year: "2-digit",
                                                })}
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap">
                                                <p className="text-sm font-bold text-accent-pink">
                                                    {formatCurrency(order.total)}
                                                </p>
                                                {order.commission_amount > 0 && (
                                                    <p className="text-[10px] text-accent-purple font-medium">
                                                        Comisión: {formatCurrency(order.commission_amount)}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                {isCancelled ? (
                                                    <span className="text-[10px] font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                                                        —
                                                    </span>
                                                ) : isPaid ? (
                                                    <span className="text-[10px] font-medium text-green-700 bg-green-100 px-2.5 py-1 rounded-full whitespace-nowrap">
                                                        ✓ Pagado
                                                    </span>
                                                ) : (order as any).pays_next_month === 1 ? (
                                                    <span className="text-[10px] font-medium text-purple-700 bg-purple-100 px-2.5 py-1 rounded-full whitespace-nowrap">
                                                        📅 Mes sig.
                                                    </span>
                                                ) : (
                                                    <span className="text-[10px] font-medium text-orange-700 bg-orange-100 px-2.5 py-1 rounded-full whitespace-nowrap">
                                                        Pendiente
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                {isCancelled ? (
                                                    <span className="text-[10px] font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                                                        —
                                                    </span>
                                                ) : isDelivered ? (
                                                    <span className="text-[10px] font-medium text-green-700 bg-green-100 px-2.5 py-1 rounded-full whitespace-nowrap">
                                                        ✓ Entregado
                                                    </span>
                                                ) : (
                                                    <span className="text-[10px] font-medium text-yellow-700 bg-yellow-100 px-2.5 py-1 rounded-full whitespace-nowrap">
                                                        Pendiente
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center justify-end gap-1">
                                                    {!isCancelled && (
                                                        <button
                                                            onClick={() =>
                                                                updateOrder(order.id_order, {
                                                                    markPaid: !isPaid,
                                                                })
                                                            }
                                                            disabled={isUpdating}
                                                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors disabled:opacity-50 ${isPaid
                                                                ? "bg-green-100 hover:bg-green-200"
                                                                : "hover:bg-green-50"
                                                                }`}
                                                            title={isPaid ? "Marcar como NO pagado" : "Marcar como pagado"}
                                                        >
                                                            <CheckCircle2
                                                                className={`w-4 h-4 ${isPaid ? "text-green-600" : "text-text-secondary"
                                                                    }`}
                                                            />
                                                        </button>
                                                    )}

                                                    {!isCancelled && (
                                                        <button
                                                            onClick={() =>
                                                                updateOrder(order.id_order, {
                                                                    markDelivered: !isDelivered,
                                                                })
                                                            }
                                                            disabled={isUpdating}
                                                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors disabled:opacity-50 ${isDelivered
                                                                ? "bg-blue-100 hover:bg-blue-200"
                                                                : "hover:bg-blue-50"
                                                                }`}
                                                            title={isDelivered ? "Marcar como NO entregado" : "Marcar como entregado"}
                                                        >
                                                            <Truck
                                                                className={`w-4 h-4 ${isDelivered ? "text-blue-600" : "text-text-secondary"
                                                                    }`}
                                                            />
                                                        </button>
                                                    )}

                                                    <Link
                                                        href={`/admin/pedidos/${order.id_order}`}
                                                        className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
                                                        title="Ver detalle"
                                                    >
                                                        <Eye className="w-4 h-4 text-text-secondary" />
                                                    </Link>

                                                    {!isCancelled ? (
                                                        <button
                                                            onClick={() => {
                                                                if (confirm(`¿Cancelar el pedido #${order.id_order}?`)) {
                                                                    updateOrder(order.id_order, { status: "cancelled" });
                                                                }
                                                            }}
                                                            disabled={isUpdating}
                                                            className="w-8 h-8 rounded-full hover:bg-red-50 flex items-center justify-center transition-colors disabled:opacity-50"
                                                            title="Cancelar pedido"
                                                        >
                                                            <XCircle className="w-4 h-4 text-red-500" />
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => {
                                                                if (confirm(`¿Reactivar el pedido #${order.id_order}?`)) {
                                                                    updateOrder(order.id_order, { status: "pending" });
                                                                }
                                                            }}
                                                            disabled={isUpdating}
                                                            className="w-8 h-8 rounded-full hover:bg-blue-50 flex items-center justify-center transition-colors disabled:opacity-50"
                                                            title="Reactivar pedido"
                                                        >
                                                            <RotateCcw className="w-4 h-4 text-blue-500" />
                                                        </button>
                                                    )}

                                                    <button
                                                        onClick={() => handleDelete(order.id_order)}
                                                        className="w-8 h-8 rounded-full hover:bg-red-50 flex items-center justify-center transition-colors"
                                                        title="Eliminar"
                                                    >
                                                        <Trash2 className="w-4 h-4 text-red-500" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            {!loading && orders.length > 0 && pagination}
        </div>
    );
}