"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    Plus,
    Trash2,
    Save,
    Truck,
    Store,
    DollarSign,
    CalendarClock,
} from "lucide-react";
import Link from "next/link";
import { formatCurrency, buildOrderMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { Client, Product, OrderItemInput } from "@/lib/types";
import { ClientSearch } from "./ClientSearch";

interface Variant {
    id_variant: number;
    id_product: number;
    scent: string;
}

interface Reseller {
    id_reseller: number;
    name: string;
    default_commission_percent: string;
}

interface OrderFormProps {
    preselectedClientId?: number;
}

export function OrderForm({ preselectedClientId }: OrderFormProps) {
    const router = useRouter();

    const [clients, setClients] = useState<Client[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [resellers, setResellers] = useState<Reseller[]>([]);
    const [selectedClientId, setSelectedClientId] = useState<number | null>(
        preselectedClientId || null
    );
    const [selectedResellerId, setSelectedResellerId] = useState<string>("");
    const [commissionPercent, setCommissionPercent] = useState<string>("");
    const [paysNextMonth, setPaysNextMonth] = useState(false);
    const [requiresDelivery, setRequiresDelivery] = useState(false);
    const [deliveryAddress, setDeliveryAddress] = useState("");
    const [notes, setNotes] = useState("");
    const [items, setItems] = useState<OrderItemInput[]>([]);
    const [isAdmin, setIsAdmin] = useState(false);
    const [freeShippingThreshold, setFreeShippingThreshold] = useState(80000);
    const [deliveryCostBase, setDeliveryCostBase] = useState(5000);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        async function load() {
            try {
                const [clientsRes, productsRes, settingsRes, resellersRes] = await Promise.all([
                    fetch("/api/clients"),
                    fetch("/api/products"),
                    fetch("/api/settings"),
                    fetch("/api/resellers"),
                ]);

                const clientsData = await clientsRes.json();
                const productsData = await productsRes.json();
                const settingsData = await settingsRes.json();
                const resellersData = await resellersRes.json();

                setClients(clientsData.clients || []);
                setProducts(productsData.products || []);
                setResellers(resellersData.resellers || []);
                setFreeShippingThreshold(
                    Number(settingsData.settings?.free_shipping_threshold) || 80000
                );
                setDeliveryCostBase(
                    Number(settingsData.settings?.delivery_cost) || 5000
                );

                if (preselectedClientId) {
                    const client = (clientsData.clients || []).find(
                        (c: Client) => c.id_client === preselectedClientId
                    );
                    if (client?.address) setDeliveryAddress(client.address);
                }
            } catch (error) {
                console.error(error);
            }
        }
        load();
    }, [preselectedClientId]);

    useEffect(() => {
        async function loadSession() {
            try {
                const res = await fetch("/api/auth/me");
                const data = await res.json();
                if (data.user?.role === "CEO" || data.user?.role === "GERENTA") {
                    setIsAdmin(true);
                }
            } catch (error) {
                console.error(error);
            }
        }
        loadSession();
    }, []);

    // Al cambiar el cliente, precargar dirección
    useEffect(() => {
        if (!selectedClientId) return;
        const client = clients.find((c) => c.id_client === selectedClientId);
        if (client?.address) setDeliveryAddress(client.address);
    }, [selectedClientId, clients]);

    // Al cambiar la revendedora, precargar % de comisión
    useEffect(() => {
        if (!selectedResellerId) {
            setCommissionPercent("");
            return;
        }
        const reseller = resellers.find(
            (r) => r.id_reseller === Number(selectedResellerId)
        );
        if (reseller) {
            setCommissionPercent(
                Number(reseller.default_commission_percent).toFixed(2)
            );
        }
    }, [selectedResellerId, resellers]);

    function addItem(product: Product) {
        const newItem: OrderItemInput = {
            id_product: product.id_product,
            id_variant: null,
            product_name: product.name,
            variant_scent: null,
            quantity: 1,
            unit_price: Number(product.price),
        };
        setItems((prev) => [...prev, newItem]);
    }

    function removeItem(index: number) {
        setItems((prev) => prev.filter((_, i) => i !== index));
    }

    function updateQuantity(index: number, quantity: number) {
        if (quantity < 1) return;
        setItems((prev) =>
            prev.map((item, i) => (i === index ? { ...item, quantity } : item))
        );
    }

    function updateVariant(
        index: number,
        variantId: number | null,
        scent: string | null
    ) {
        setItems((prev) =>
            prev.map((item, i) =>
                i === index
                    ? { ...item, id_variant: variantId, variant_scent: scent }
                    : item
            )
        );
    }

    const subtotal = items.reduce(
        (acc, item) => acc + item.unit_price * item.quantity,
        0
    );
    const deliveryCost =
        requiresDelivery && subtotal < freeShippingThreshold ? deliveryCostBase : 0;
    const total = subtotal + deliveryCost;
    const qualifiesForFreeShipping = subtotal >= freeShippingThreshold;

    const commissionAmount =
        selectedResellerId && commissionPercent
            ? (subtotal * Number(commissionPercent)) / 100
            : 0;

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");

        if (!selectedClientId) {
            setError("Tenés que seleccionar un cliente");
            return;
        }

        if (items.length === 0) {
            setError("Agregá al menos un producto");
            return;
        }

        if (requiresDelivery && !deliveryAddress.trim()) {
            setError("Si requiere envío, tenés que ingresar la dirección");
            return;
        }

        setSaving(true);

        try {
            const res = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id_client: selectedClientId,
                    id_reseller: selectedResellerId ? Number(selectedResellerId) : null,
                    commission_percent: commissionPercent
                        ? Number(commissionPercent)
                        : null,
                    pays_next_month: paysNextMonth,
                    requires_delivery: requiresDelivery,
                    delivery_address: deliveryAddress,
                    notes,
                    items,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Error al guardar el pedido");
                setSaving(false);
                return;
            }

            if (!isAdmin) {
                const detailRes = await fetch(`/api/orders/${data.id_order}`);
                const detailData = await detailRes.json();

                if (detailRes.ok && detailData.order) {
                    const message = buildOrderMessage(
                        detailData.order,
                        detailData.order.items
                    );
                    const url = buildWhatsAppUrl(message);
                    window.open(url, "_blank");
                }
            }

            if (isAdmin) {
                router.push(`/admin/pedidos/${data.id_order}`);
            } else {
                router.push("/admin/pedidos");
            }
            router.refresh();
        } catch {
            setError("Error de conexión");
            setSaving(false);
        }
    }

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex items-center gap-4">
                <Link
                    href="/admin/pedidos"
                    className="flex-none w-10 h-10 rounded-full bg-white border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 text-text-primary" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-text-primary">Nuevo pedido</h1>
                    <p className="text-sm text-text-secondary mt-1">
                        Elegí el cliente y agregá los productos
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                {/* Cliente */}
                <div className="bg-white rounded-3xl shadow-card border border-gray-100/50 p-6">
                    <h2 className="text-sm font-semibold text-text-primary mb-4">
                        Cliente
                    </h2>
                    <ClientSearch
                        clients={clients}
                        selectedClientId={selectedClientId}
                        onSelect={setSelectedClientId}
                    />
                </div>

                {/* Revendedora */}
                <div className="bg-white rounded-3xl shadow-card border border-gray-100/50 p-6 space-y-4">
                    <div className="flex items-center gap-2">
                        <Store className="w-4 h-4 text-accent-purple" />
                        <h2 className="text-sm font-semibold text-text-primary">
                            Revendedora (opcional)
                        </h2>
                    </div>
                    <p className="text-xs text-text-secondary -mt-2">
                        Si este pedido lo vendió una revendedora, seleccionala acá.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-medium text-text-secondary block mb-1.5">
                                Revendedora
                            </label>
                            <select
                                value={selectedResellerId}
                                onChange={(e) => setSelectedResellerId(e.target.value)}
                                className="input"
                            >
                                <option value="">— Sin revendedora —</option>
                                {resellers.map((r) => (
                                    <option key={r.id_reseller} value={r.id_reseller}>
                                        {r.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {selectedResellerId && (
                            <div>
                                <label className="text-xs font-medium text-text-secondary block mb-1.5">
                                    Comisión (%)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    step="0.01"
                                    value={commissionPercent}
                                    onChange={(e) => setCommissionPercent(e.target.value)}
                                    className="input"
                                    placeholder="20"
                                />
                            </div>
                        )}
                    </div>

                    {selectedResellerId && commissionAmount > 0 && (
                        <div className="bg-accent-purple/10 border border-accent-purple/20 rounded-2xl p-4 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <DollarSign className="w-4 h-4 text-accent-purple" />
                                <span className="text-sm font-medium text-text-primary">
                                    Comisión a pagar
                                </span>
                            </div>
                            <span className="text-xl font-bold text-accent-purple">
                                {formatCurrency(commissionAmount)}
                            </span>
                        </div>
                    )}
                </div>

                {/* Productos */}
                <div className="bg-white rounded-3xl shadow-card border border-gray-100/50 p-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-text-primary">
                            Productos
                        </h2>
                        <span className="text-xs text-text-secondary">
                            {items.length} item{items.length !== 1 ? "s" : ""}
                        </span>
                    </div>

                    <ProductPicker products={products} onAdd={addItem} />

                    {items.length > 0 ? (
                        <div className="space-y-2">
                            {items.map((item, index) => (
                                <OrderItemRow
                                    key={index}
                                    item={item}
                                    onRemove={() => removeItem(index)}
                                    onUpdateQuantity={(q) => updateQuantity(index, q)}
                                    onUpdateVariant={(vid, scent) =>
                                        updateVariant(index, vid, scent)
                                    }
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-text-secondary text-sm border-2 border-dashed border-gray-100 rounded-2xl">
                            Agregá productos al pedido
                        </div>
                    )}
                </div>

                {/* Envío */}
                <div className="bg-white rounded-3xl shadow-card border border-gray-100/50 p-6 space-y-4">
                    <div className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            id="requiresDelivery"
                            checked={requiresDelivery}
                            onChange={(e) => setRequiresDelivery(e.target.checked)}
                            className="w-4 h-4 rounded border-gray-300 text-accent-pink focus:ring-accent-pink/20"
                        />
                        <label
                            htmlFor="requiresDelivery"
                            className="text-sm font-medium text-text-primary flex items-center gap-2"
                        >
                            <Truck className="w-4 h-4" />
                            Requiere envío
                        </label>
                    </div>

                    {requiresDelivery && (
                        <div className="space-y-3 pt-2">
                            <input
                                type="text"
                                value={deliveryAddress}
                                onChange={(e) => setDeliveryAddress(e.target.value)}
                                placeholder="Dirección de entrega"
                                className="input"
                            />
                            <div
                                className={`text-xs p-3 rounded-xl ${qualifiesForFreeShipping
                                        ? "bg-green-50 text-green-700 border border-green-100"
                                        : "bg-yellow-50 text-yellow-700 border border-yellow-100"
                                    }`}
                            >
                                {qualifiesForFreeShipping ? (
                                    <>
                                        🎉 Este pedido califica para envío <b>gratis</b> (supera{" "}
                                        {formatCurrency(freeShippingThreshold)})
                                    </>
                                ) : (
                                    <>
                                        🚚 Se cobrará envío de{" "}
                                        <b>{formatCurrency(deliveryCostBase)}</b>. Envío gratis a
                                        partir de {formatCurrency(freeShippingThreshold)}
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Cobra a mes siguiente */}
                <div className="bg-white rounded-3xl shadow-card border border-gray-100/50 p-6">
                    <div className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            id="paysNextMonth"
                            checked={paysNextMonth}
                            onChange={(e) => setPaysNextMonth(e.target.checked)}
                            className="w-4 h-4 rounded border-gray-300 text-accent-pink focus:ring-accent-pink/20"
                        />
                        <label
                            htmlFor="paysNextMonth"
                            className="text-sm font-medium text-text-primary flex items-center gap-2"
                        >
                            <CalendarClock className="w-4 h-4" />
                            Se cobra a mes siguiente
                        </label>
                    </div>
                    <p className="text-xs text-text-secondary mt-2">
                        Marcá esta opción si el pedido se cobrará recién el mes que viene.
                        Quedará como pendiente de pago.
                    </p>
                </div>

                {/* Notas */}
                <div className="bg-white rounded-3xl shadow-card border border-gray-100/50 p-6">
                    <h2 className="text-sm font-semibold text-text-primary mb-3">
                        Notas (opcional)
                    </h2>
                    <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Ej: Entregar el viernes, cliente avisa cuando llega..."
                        rows={3}
                        className="input resize-none"
                    />
                </div>

                {/* Resumen */}
                <div className="bg-gradient-soft rounded-3xl p-6 space-y-3">
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-text-secondary">Subtotal</span>
                        <span className="font-semibold text-text-primary">
                            {formatCurrency(subtotal)}
                        </span>
                    </div>
                    {requiresDelivery && (
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-text-secondary">Envío</span>
                            <span className="font-semibold text-text-primary">
                                {deliveryCost > 0 ? formatCurrency(deliveryCost) : "Gratis"}
                            </span>
                        </div>
                    )}
                    {selectedResellerId && commissionAmount > 0 && (
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-text-secondary">
                                Comisión ({Number(commissionPercent).toFixed(0)}%)
                            </span>
                            <span className="font-semibold text-accent-purple">
                                {formatCurrency(commissionAmount)}
                            </span>
                        </div>
                    )}
                    <div className="flex items-center justify-between pt-3 border-t border-white/60">
                        <span className="text-base font-semibold text-text-primary">
                            Total
                        </span>
                        <span className="text-2xl font-bold text-accent-pink">
                            {formatCurrency(total)}
                        </span>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-100 text-red-600 text-xs rounded-xl px-4 py-3">
                        {error}
                    </div>
                )}

                <div className="barra-guardar flex items-center justify-end gap-3">
                    <p className="md:hidden flex-none text-lg font-bold text-text-primary" aria-live="polite">
                        {formatCurrency(total)}
                    </p>
                    <Link
                        href="/admin/pedidos"
                        className="hidden md:block px-5 py-2.5 rounded-full text-sm font-medium text-text-secondary hover:bg-gray-50 transition-colors"
                    >
                        Cancelar
                    </Link>
                    <button
                        type="submit"
                        disabled={saving || items.length === 0 || !selectedClientId}
                        className="flex items-center gap-2 bg-gradient-main text-white rounded-full px-6 py-3 text-sm font-medium hover:opacity-90 transition-all active:scale-95 disabled:opacity-50"
                    >
                        <Save className="w-4 h-4" />
                        {saving
                            ? "Guardando..."
                            : isAdmin
                                ? "Guardar pedido"
                                : "Guardar y enviar"}
                    </button>
                </div>
            </form>

            <style jsx global>{`
        .input {
          width: 100%;
          padding: 0.625rem 1rem;
          border-radius: 0.75rem;
          border: 1px solid #e5e7eb;
          font-size: 0.875rem;
          outline: none;
          transition: all 0.15s;
          background: #fff;
        }
        .input:focus {
          border-color: rgba(255, 77, 141, 0.5);
          box-shadow: 0 0 0 2px rgba(255, 77, 141, 0.1);
        }
      `}</style>
        </div>
    );
}

/* ============================================================
   SELECTOR DE PRODUCTOS
   ============================================================ */
/** En el celular la lista de productos puede abrirse detrás de la barra de guardar. */
function scrollToView(element: HTMLElement | null) {
    element?.scrollIntoView({ block: "nearest" });
}

function ProductPicker({
    products,
    onAdd,
}: {
    products: Product[];
    onAdd: (p: Product) => void;
}) {
    const [search, setSearch] = useState("");
    const [open, setOpen] = useState(false);

    const filtered = products.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-gray-200 text-sm text-text-secondary hover:border-accent-pink/50 transition-colors"
            >
                <span className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Agregar producto
                </span>
            </button>

            {open && (
                <div
                    ref={scrollToView}
                    className="absolute z-20 top-full left-0 right-0 mt-2 scroll-mt-20 scroll-mb-24 bg-white border border-gray-100 rounded-2xl shadow-popup overflow-hidden"
                >
                    <div className="p-3 border-b border-gray-100">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar producto..."
                            autoFocus
                            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-accent-pink/50"
                        />
                    </div>
                    <div className="max-h-[45vh] md:max-h-64 overflow-y-auto">
                        {filtered.length === 0 ? (
                            <div className="p-4 text-center text-text-secondary text-sm">
                                No hay productos
                            </div>
                        ) : (
                            filtered.map((product) => (
                                <button
                                    key={product.id_product}
                                    type="button"
                                    onClick={() => {
                                        onAdd(product);
                                        setSearch("");
                                        setOpen(false);
                                    }}
                                    className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors text-left border-b border-gray-50 last:border-0"
                                >
                                    <div>
                                        <p className="text-sm font-medium text-text-primary">
                                            {product.name}
                                        </p>
                                        <p className="text-xs text-text-secondary">
                                            {product.category_name}
                                            {product.size_name && ` • ${product.size_name}`}
                                        </p>
                                    </div>
                                    <span className="text-sm font-semibold text-accent-pink">
                                        {formatCurrency(product.price)}
                                    </span>
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

/* ============================================================
   FILA DE ITEM
   ============================================================ */
function OrderItemRow({
    item,
    onRemove,
    onUpdateQuantity,
    onUpdateVariant,
}: {
    item: OrderItemInput;
    onRemove: () => void;
    onUpdateQuantity: (q: number) => void;
    onUpdateVariant: (variantId: number | null, scent: string | null) => void;
}) {
    const [variants, setVariants] = useState<Variant[]>([]);
    const [loadingVariants, setLoadingVariants] = useState(false);

    useEffect(() => {
        async function loadVariants() {
            setLoadingVariants(true);
            try {
                const res = await fetch(`/api/products/${item.id_product}/variants`);
                const data = await res.json();
                setVariants(data.variants || []);
            } catch (error) {
                console.error(error);
            } finally {
                setLoadingVariants(false);
            }
        }
        loadVariants();
    }, [item.id_product]);

    return (
        <div className="flex flex-wrap md:flex-nowrap items-center gap-3 p-3 bg-gray-50 rounded-2xl">
            <div className="basis-[calc(100%-3.5rem)] md:basis-0 md:flex-1 min-w-0">
                <p className="text-sm font-medium text-text-primary md:truncate">
                    {item.product_name}
                </p>
                <p className="text-xs text-text-secondary">
                    {formatCurrency(item.unit_price)} c/u
                </p>
            </div>

            {variants.length > 0 && (
                <select
                    value={item.id_variant || ""}
                    onChange={(e) => {
                        const vid = e.target.value ? Number(e.target.value) : null;
                        const v = variants.find((x) => x.id_variant === vid);
                        onUpdateVariant(vid, v?.scent || null);
                    }}
                    className="order-1 md:order-none basis-full md:basis-auto min-w-0 px-3 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-accent-pink/50 bg-white"
                >
                    <option value="">Sin fragancia</option>
                    {variants.map((v) => (
                        <option key={v.id_variant} value={v.id_variant}>
                            {v.scent}
                        </option>
                    ))}
                </select>
            )}

            <div className="order-1 md:order-none flex items-center gap-2">
                <button
                    type="button"
                    aria-label="Restar uno"
                    onClick={() => onUpdateQuantity(item.quantity - 1)}
                    className="w-11 h-11 md:w-8 md:h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-white transition-colors"
                >
                    −
                </button>
                <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => onUpdateQuantity(Number(e.target.value) || 1)}
                    className="w-14 text-center px-2 py-1.5 rounded-lg border border-gray-200 text-sm outline-none focus:border-accent-pink/50 bg-white"
                />
                <button
                    type="button"
                    aria-label="Sumar uno"
                    onClick={() => onUpdateQuantity(item.quantity + 1)}
                    className="w-11 h-11 md:w-8 md:h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-white transition-colors"
                >
                    +
                </button>
            </div>

            <div className="order-1 md:order-none ml-auto md:ml-0 text-sm font-bold text-accent-pink md:w-24 md:text-right">
                {formatCurrency(item.unit_price * item.quantity)}
            </div>

            <button
                type="button"
                onClick={onRemove}
                aria-label={`Quitar ${item.product_name}`}
                className="w-11 h-11 md:w-8 md:h-8 rounded-full hover:bg-red-50 flex items-center justify-center transition-colors"
            >
                <Trash2 className="w-4 h-4 text-red-500" />
            </button>
        </div>
    );
}