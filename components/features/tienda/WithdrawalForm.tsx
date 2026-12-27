"use client";

import { useState } from "react";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const INPUT =
    "w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-base text-text-primary outline-none focus:border-accent-pink/50 focus:ring-2 focus:ring-accent-pink/10";
const LABEL = "block text-sm font-medium text-text-primary mb-1.5";

export function WithdrawalForm() {
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const [done, setDone] = useState<{ code: string; whatsappUrl: string } | null>(null);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.currentTarget));
        setError("");
        setSending(true);
        try {
            const res = await fetch("/api/public/withdrawals", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            const result = await res.json();
            if (!res.ok) {
                setError(result.error || "No pudimos registrar tu solicitud");
                return;
            }
            setDone({
                code: result.code,
                whatsappUrl: buildWhatsAppUrl(
                    `Hola! Pedí el arrepentimiento de mi compra${data.id_order ? ` (pedido ${data.id_order})` : ""}. Mi código es ${result.code}.`
                ),
            });
        } catch {
            setError("Error de conexión. Intentá de nuevo.");
        } finally {
            setSending(false);
        }
    }

    if (done) {
        return (
            <div
                role="status"
                className="bg-white rounded-3xl shadow-card border border-gray-100/50 p-6 text-center space-y-4"
            >
                <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto" />
                <div>
                    <h2 className="text-lg font-semibold text-text-primary">
                        Registramos tu arrepentimiento
                    </h2>
                    <p className="text-sm text-text-secondary mt-1">Guardá este código:</p>
                </div>
                <p className="text-2xl font-bold tracking-wide text-text-primary select-all">
                    {done.code}
                </p>
                <a
                    href={done.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 underline underline-offset-4"
                >
                    <MessageCircle className="w-4 h-4" />
                    Coordinar por WhatsApp
                </a>
            </div>
        );
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="relative bg-white rounded-3xl shadow-card border border-gray-100/50 p-6 space-y-4 overflow-hidden"
        >
            <div>
                <label htmlFor="w-name" className={LABEL}>Nombre completo</label>
                <input id="w-name" name="name" required maxLength={120} autoComplete="name" className={INPUT} />
            </div>
            <div>
                <label htmlFor="w-email" className={LABEL}>Email</label>
                <input id="w-email" name="email" type="email" required maxLength={254} autoComplete="email" className={INPUT} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="w-phone" className={LABEL}>Teléfono (opcional)</label>
                    <input id="w-phone" name="phone" type="tel" maxLength={40} autoComplete="tel" className={INPUT} />
                </div>
                <div>
                    <label htmlFor="w-order" className={LABEL}>N° de pedido (opcional)</label>
                    <input id="w-order" name="id_order" inputMode="numeric" maxLength={10} className={INPUT} />
                </div>
            </div>
            <div>
                <label htmlFor="w-message" className={LABEL}>Comentario (opcional)</label>
                <textarea id="w-message" name="message" rows={3} maxLength={1000} className={`${INPUT} resize-none`} />
            </div>

            {/* Campo trampa: invisible para las personas */}
            <div aria-hidden="true" className="absolute -left-[9999px]">
                <label htmlFor="w-website">No completar este campo</label>
                <input id="w-website" name="website" tabIndex={-1} autoComplete="off" />
            </div>

            {error && (
                <p role="alert" className="bg-red-50 border border-red-100 text-red-700 text-sm rounded-xl px-4 py-3">
                    {error}
                </p>
            )}

            <button
                type="submit"
                disabled={sending}
                className="w-full bg-gradient-main text-white rounded-full px-6 py-3.5 text-sm font-semibold hover:opacity-90 transition-all active:scale-95 disabled:opacity-50"
            >
                {sending ? "Enviando..." : "Quiero arrepentirme de mi compra"}
            </button>
        </form>
    );
}
