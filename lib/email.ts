import { getSettings } from "./settings";
import { totalLabel } from "./shipping";
import { getSiteUrl } from "./slug";

/**
 * Aviso por email de cada pedido nuevo de la tienda.
 * Usa Resend (gratis hasta 3.000 mails por mes) con su API por HTTP, sin librerías.
 * Variables: RESEND_API_KEY (obligatoria para enviar) y EMAIL_FROM (opcional).
 * El destinatario se cambia en Admin → Configuración.
 * Si falla, el pedido NO se pierde: ya está guardado y solo queda el aviso en el log.
 */
export interface OrderEmailData {
    id_order: number;
    client_name: string;
    client_email: string;
    client_phone: string;
    requires_delivery: boolean;
    delivery_address: string | null;
    notes: string | null;
    subtotal: number;
    /** Texto del envío; null si retira */
    shipping: string | null;
    total: number;
    items: { product_name: string; variant_scent: string | null; quantity: number; subtotal: number }[];
}

const money = (n: number) => `$${Math.round(n).toLocaleString("es-AR")}`;

function esc(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

interface Mail {
    replyTo?: string;
    subject: string;
    text: string;
    html?: string;
}

/** Manda un mail a la casilla de avisos de la tienda. */
async function sendToShop(apiKey: string, mail: Mail): Promise<void> {
    const { order_notification_email: to } = await getSettings(["order_notification_email"]);
    await sendMail(apiKey, to, mail);
}

async function sendMail(apiKey: string, to: string, mail: Mail): Promise<void> {
    const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
            from: process.env.EMAIL_FROM || "AIMA Aromas <onboarding@resend.dev>",
            to: [to],
            reply_to: mail.replyTo,
            subject: mail.subject,
            text: mail.text,
            html: mail.html,
        }),
        signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
        console.error("Resend rechazó el mail:", res.status, await res.text());
    }
}

export async function sendNewOrderEmail(order: OrderEmailData): Promise<void> {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
        console.warn("Aviso de pedido no enviado: falta RESEND_API_KEY.");
        return;
    }

    try {
        const adminUrl = `${getSiteUrl()}/admin/pedidos/${order.id_order}`;

        const lines = order.items.map(
            (i) =>
                `${i.quantity} x ${i.product_name}${i.variant_scent ? ` (${i.variant_scent})` : ""} — ${money(i.subtotal)}`
        );
        const text = [
            `Nuevo pedido #${order.id_order} desde la tienda`,
            "",
            `Clienta: ${order.client_name}`,
            `Teléfono: ${order.client_phone}`,
            `Email: ${order.client_email}`,
            order.requires_delivery ? `Envío a: ${order.delivery_address ?? "—"}` : "Retira / sin envío",
            "",
            ...lines,
            "",
            ...(order.shipping ? [`Envío: ${order.shipping}`] : []),
            `${totalLabel(order.shipping).toUpperCase()}: ${money(order.total)}`,
            order.notes ? `\nNotas: ${order.notes}` : "",
            "",
            `Ver en el panel: ${adminUrl}`,
        ].join("\n");

        const html = `
<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#222">
  <h2 style="margin:0 0 4px">🛍️ Nuevo pedido #${order.id_order}</h2>
  <p style="margin:0 0 16px;color:#666">Llegó desde la tienda online</p>
  <p style="margin:0"><b>${esc(order.client_name)}</b><br>${esc(order.client_phone)} · ${esc(order.client_email)}</p>
  <p style="margin:12px 0">${order.requires_delivery ? `📍 Envío a: ${esc(order.delivery_address ?? "—")}` : "🏠 Retira / sin envío"}</p>
  <table style="width:100%;border-collapse:collapse;font-size:14px">
    ${order.items
        .map(
            (i) => `<tr><td style="padding:6px 0;border-bottom:1px solid #eee">${i.quantity} × ${esc(i.product_name)}${i.variant_scent ? ` <span style="color:#888">(${esc(i.variant_scent)})</span>` : ""}</td><td style="padding:6px 0;border-bottom:1px solid #eee;text-align:right">${money(i.subtotal)}</td></tr>`
        )
        .join("")}
  </table>
  <p style="text-align:right;margin:12px 0 0">${order.shipping ? `Envío: ${esc(order.shipping)}<br>` : ""}<b style="font-size:18px">${totalLabel(order.shipping).toUpperCase()}: ${money(order.total)}</b></p>
  ${order.notes ? `<p style="background:#faf5ff;padding:10px;border-radius:8px">📝 ${esc(order.notes)}</p>` : ""}
  <p style="margin-top:20px"><a href="${adminUrl}" style="background:#ec4899;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none">Ver pedido en el panel</a></p>
</div>`;

        await sendToShop(apiKey, {
            replyTo: order.client_email,
            subject: `🛍️ Nuevo pedido #${order.id_order} — ${order.client_name} — ${money(order.total)}`,
            text,
            html,
        });
    } catch (error) {
        console.error("No se pudo enviar el aviso de pedido:", error);
    }
}

/** Aviso de un pedido de arrepentimiento. Si falla, igual queda en el panel. */
export async function sendWithdrawalEmail(request: {
    code: string;
    id_order: number | null;
    name: string;
    email: string;
    phone: string;
    message: string;
}): Promise<void> {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
        console.warn("Aviso de arrepentimiento no enviado: falta RESEND_API_KEY.");
        return;
    }
    try {
        await sendToShop(apiKey, {
            replyTo: request.email,
            subject: `Arrepentimiento ${request.code} — ${request.name}`,
            text: [
                `${request.name} pidió arrepentirse de una compra.`,
                "",
                `Código: ${request.code}`,
                `Pedido: ${request.id_order ? `#${request.id_order}` : "no lo indicó"}`,
                `Email: ${request.email}`,
                ...(request.phone ? [`Teléfono: ${request.phone}`] : []),
                ...(request.message ? ["", request.message] : []),
                "",
                `Ver en el panel: ${getSiteUrl()}/admin/arrepentimientos`,
            ].join("\n"),
        });
    } catch (error) {
        console.error("No se pudo enviar el aviso de arrepentimiento:", error);
    }
}

/** Link para crear una contraseña nueva del panel. */
export async function sendPasswordResetEmail(reset: {
    to: string;
    name: string;
    url: string;
    minutes: number;
}): Promise<void> {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
        console.warn("Recupero de contraseña no enviado: falta RESEND_API_KEY.");
        return;
    }
    const ignore = "Si no lo pediste, ignorá este mail: tu contraseña sigue siendo la misma.";
    await sendMail(apiKey, reset.to, {
        subject: "Creá tu contraseña nueva de AIMA Aromas",
        text: [
            `Hola ${reset.name}:`,
            "",
            "Pediste crear una contraseña nueva para el panel de AIMA Aromas. Entrá a este link:",
            reset.url,
            "",
            `Vence en ${reset.minutes} minutos y sirve una sola vez.`,
            ignore,
        ].join("\n"),
        html: `
<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#222">
  <h2 style="margin:0 0 16px">Creá tu contraseña nueva</h2>
  <p>Hola ${esc(reset.name)}: pediste crear una contraseña nueva para el panel de AIMA Aromas.</p>
  <p style="margin:24px 0"><a href="${esc(reset.url)}" style="background:#ec4899;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none">Crear contraseña nueva</a></p>
  <p style="color:#666;font-size:14px">El link vence en ${reset.minutes} minutos y sirve una sola vez. ${ignore}</p>
</div>`,
    });
}
