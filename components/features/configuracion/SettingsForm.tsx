"use client";

import { useEffect, useState } from "react";
import { Save, Truck, Cake, Loader2, MessageCircle, Mail, Info } from "lucide-react";
import {
    DEFAULT_SETTINGS,
    SHOP_INFO_KEYS,
    SHOP_INFO_MAX_LENGTH,
} from "@/lib/settings-defaults";

const SHOP_INFO_FIELDS: Record<
    (typeof SHOP_INFO_KEYS)[number],
    { label: string; placeholder: string }
> = {
    lead_time: { label: "Demora de los productos a pedido", placeholder: "Ej: entre X y X días hábiles" },
    payment_methods: { label: "Formas de pago", placeholder: "Ej: efectivo, transferencia..." },
    shipping_info: { label: "Zonas de envío", placeholder: "¿A dónde enviás y cómo?" },
    pickup_info: { label: "Retiro", placeholder: "¿Por qué zona y en qué horarios se puede retirar?" },
    returns_info: { label: "Cambios y devoluciones", placeholder: "¿Qué pasa si algo llega roto o equivocado?" },
};

export function SettingsForm() {
    const [settings, setSettings] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        async function load() {
            try {
                const res = await fetch("/api/settings");
                const data = await res.json();
                setSettings(data.settings || {});
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, []);

    function update(key: string, value: string) {
        setSettings((prev) => ({ ...prev, [key]: value }));
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setMessage("");
        setError("");

        try {
            const res = await fetch("/api/settings", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ settings }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Error al guardar");
                setSaving(false);
                return;
            }

            setMessage("✅ Configuración guardada");
            setTimeout(() => setMessage(""), 3000);
        } catch {
            setError("Error de conexión");
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="text-center py-16 text-text-secondary text-sm">
                Cargando configuración...
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-3xl mx-auto">
            <div>
                <h1 className="text-2xl font-bold text-text-primary">Configuración</h1>
                <p className="text-sm text-text-secondary mt-1">
                    Ajustes generales del sistema (solo CEO)
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                {/* Envío */}
                <section className="bg-white rounded-3xl shadow-card border border-gray-100/50 p-6 space-y-4">
                    <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                        <div className="flex-none w-10 h-10 rounded-xl bg-gradient-soft flex items-center justify-center">
                            <Truck className="w-5 h-5 text-accent-pink" />
                        </div>
                        <div>
                            <h2 className="text-base font-semibold text-text-primary">
                                Envío
                            </h2>
                            <p className="text-xs text-text-secondary">
                                Configuración del envío a domicilio
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Field label="Monto para envío gratis ($)">
                            <input
                                type="number"
                                min="0"
                                value={settings.free_shipping_threshold || DEFAULT_SETTINGS.free_shipping_threshold}
                                onChange={(e) =>
                                    update("free_shipping_threshold", e.target.value)
                                }
                                className="input"
                            />
                            <p className="text-[10px] text-text-secondary mt-1">
                                En la tienda, los envíos en CABA son gratis desde este monto
                            </p>
                        </Field>

                        <Field label="Costo de envío ($)">
                            <input
                                type="number"
                                min="0"
                                value={settings.delivery_cost || DEFAULT_SETTINGS.delivery_cost}
                                onChange={(e) => update("delivery_cost", e.target.value)}
                                className="input"
                            />
                            <p className="text-[10px] text-text-secondary mt-1">
                                Solo para los pedidos que cargás desde el panel. En la tienda el
                                costo se confirma por WhatsApp
                            </p>
                        </Field>
                    </div>
                </section>

                {/* Contacto y avisos */}
                <section className="bg-white rounded-3xl shadow-card border border-gray-100/50 p-6 space-y-4">
                    <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                        <div className="flex-none w-10 h-10 rounded-xl bg-gradient-soft flex items-center justify-center">
                            <MessageCircle className="w-5 h-5 text-accent-pink" />
                        </div>
                        <div>
                            <h2 className="text-base font-semibold text-text-primary">
                                Contacto y avisos
                            </h2>
                            <p className="text-xs text-text-secondary">
                                WhatsApp de la tienda y mail donde llegan los pedidos nuevos
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Field label="WhatsApp de la tienda">
                            <input
                                type="tel"
                                inputMode="numeric"
                                value={settings.whatsapp_number ?? DEFAULT_SETTINGS.whatsapp_number}
                                onChange={(e) => update("whatsapp_number", e.target.value)}
                                placeholder="5491112345678"
                                className="input"
                            />
                            <p className="text-[10px] text-text-secondary mt-1">
                                Con código de país y sin espacios ni signos (Argentina: 549 + área +
                                número). Es el número al que se envían los pedidos y las consultas
                                de demora.
                            </p>
                        </Field>

                        <Field label="Mail para avisos de pedidos nuevos">
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                                <input
                                    type="email"
                                    value={
                                        settings.order_notification_email ??
                                        DEFAULT_SETTINGS.order_notification_email
                                    }
                                    onChange={(e) =>
                                        update("order_notification_email", e.target.value)
                                    }
                                    placeholder="pedidos@tumarca.com"
                                    className="input !pl-10"
                                />
                            </div>
                            <p className="text-[10px] text-text-secondary mt-1">
                                Cada pedido que llega desde la tienda se avisa a este mail. Podés
                                cambiarlo cuando tengas el mail de la marca.
                            </p>
                        </Field>
                    </div>
                </section>

                {/* Información de compra */}
                <section className="bg-white rounded-3xl shadow-card border border-gray-100/50 p-6 space-y-4">
                    <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                        <div className="flex-none w-10 h-10 rounded-xl bg-gradient-soft flex items-center justify-center">
                            <Info className="w-5 h-5 text-accent-pink" />
                        </div>
                        <div>
                            <h2 className="text-base font-semibold text-text-primary">
                                Información de compra
                            </h2>
                            <p className="text-xs text-text-secondary">
                                Se muestra al pie de la tienda. Lo que dejes vacío no aparece.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {SHOP_INFO_KEYS.map((key) => (
                            <Field key={key} label={SHOP_INFO_FIELDS[key].label}>
                                <textarea
                                    rows={2}
                                    maxLength={SHOP_INFO_MAX_LENGTH}
                                    value={settings[key] ?? DEFAULT_SETTINGS[key]}
                                    onChange={(e) => update(key, e.target.value)}
                                    placeholder={SHOP_INFO_FIELDS[key].placeholder}
                                    className="input resize-none"
                                />
                            </Field>
                        ))}
                        <Field label="Instagram">
                            <input
                                type="text"
                                value={settings.instagram ?? DEFAULT_SETTINGS.instagram}
                                onChange={(e) => update("instagram", e.target.value)}
                                placeholder="@usuario"
                                className="input"
                            />
                        </Field>
                    </div>
                </section>

                {/* Cumpleaños */}
                <section className="bg-white rounded-3xl shadow-card border border-gray-100/50 p-6 space-y-4">
                    <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                        <div className="flex-none w-10 h-10 rounded-xl bg-gradient-soft flex items-center justify-center">
                            <Cake className="w-5 h-5 text-accent-pink" />
                        </div>
                        <div>
                            <h2 className="text-base font-semibold text-text-primary">
                                Cumpleaños
                            </h2>
                            <p className="text-xs text-text-secondary">
                                Mensaje y descuento para clientes que cumplen años
                            </p>
                        </div>
                    </div>

                    <Field label="Tipo de descuento">
                        <select
                            value={settings.birthday_discount_type || "percent"}
                            onChange={(e) =>
                                update("birthday_discount_type", e.target.value)
                            }
                            className="input"
                        >
                            <option value="percent">Porcentaje (%)</option>
                            <option value="amount">Monto fijo ($)</option>
                        </select>
                    </Field>

                    {settings.birthday_discount_type === "amount" ? (
                        <Field label="Descuento ($)">
                            <input
                                type="number"
                                min="0"
                                value={settings.birthday_discount_amount || "0"}
                                onChange={(e) =>
                                    update("birthday_discount_amount", e.target.value)
                                }
                                className="input"
                            />
                        </Field>
                    ) : (
                        <Field label="Descuento (%)">
                            <input
                                type="number"
                                min="0"
                                max="100"
                                value={settings.birthday_discount_percent || "15"}
                                onChange={(e) =>
                                    update("birthday_discount_percent", e.target.value)
                                }
                                className="input"
                            />
                        </Field>
                    )}

                    <Field label="Mensaje de felicitación">
                        <textarea
                            rows={5}
                            value={settings.birthday_message || ""}
                            onChange={(e) => update("birthday_message", e.target.value)}
                            className="input resize-none"
                        />
                        <div className="text-[10px] text-text-secondary mt-2 space-y-0.5">
                            <p>
                                <b>Variables disponibles:</b>
                            </p>
                            <p>
                                • <code className="bg-gray-100 px-1 rounded">{"{nombre}"}</code> →
                                primer nombre del cliente
                            </p>
                            <p>
                                • <code className="bg-gray-100 px-1 rounded">
                                    {"{nombre_completo}"}
                                </code>{" "}
                                → nombre completo
                            </p>
                            <p>
                                • <code className="bg-gray-100 px-1 rounded">{"{descuento}"}</code>{" "}
                                → descuento configurado arriba
                            </p>
                        </div>
                    </Field>
                </section>

                {/* Mensajes */}
                {message && (
                    <div className="bg-green-50 border border-green-100 text-green-700 text-sm rounded-2xl px-4 py-3">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-2xl px-4 py-3">
                        {error}
                    </div>
                )}

                {/* Botón guardar */}
                <div className="flex items-center justify-end">
                    <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center gap-2 bg-gradient-main text-white rounded-full px-6 py-3 text-sm font-medium hover:opacity-90 transition-all active:scale-95 disabled:opacity-50"
                    >
                        {saving ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Save className="w-4 h-4" />
                        )}
                        {saving ? "Guardando..." : "Guardar cambios"}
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
        code {
          font-family: monospace;
        }
      `}</style>
        </div>
    );
}

function Field({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div>
            <label className="text-xs font-medium text-text-secondary block mb-1.5">
                {label}
            </label>
            {children}
        </div>
    );
}