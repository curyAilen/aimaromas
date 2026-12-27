import { randomInt } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { sendWithdrawalEmail } from "@/lib/email";
import { countRecent, getClientIp, recordEvent } from "@/lib/rate-limit";
import { ensureSchema } from "@/lib/schema";
import { cleanLine, cleanParagraphs } from "@/lib/text";

const BUCKET = "withdrawal";
const MAX_PER_HOUR = 10;
// Sin letras ni números que se confundan (0/O, 1/I/L)
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function newCode(): string {
    let code = "ARR-";
    for (let i = 0; i < 8; i++) code += ALPHABET[randomInt(ALPHABET.length)];
    return code;
}

// POST /api/public/withdrawals
// Registra el arrepentimiento y devuelve el código en el momento.
export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => null);
        // Campo trampa: las personas no lo ven, los robots sí
        if (!body || cleanLine(body.website)) {
            return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
        }

        const name = cleanLine(body.name);
        const email = cleanLine(body.email).toLowerCase();
        const phone = cleanLine(body.phone);
        const message = cleanParagraphs(body.message);
        const orderText = cleanLine(body.id_order).replace(/^#/, "");
        const idOrder = /^\d{1,9}$/.test(orderText) ? Number(orderText) : null;

        if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
            return NextResponse.json(
                { error: "Completá tu nombre y un email válido" },
                { status: 400 }
            );
        }
        if (orderText && idOrder === null) {
            return NextResponse.json(
                { error: "El número de pedido lleva solo números. Si no lo tenés, dejalo vacío." },
                { status: 400 }
            );
        }
        if (name.length > 120 || email.length > 254 || phone.length > 40 || message.length > 1000) {
            return NextResponse.json({ error: "Alguno de los datos es demasiado largo" }, { status: 400 });
        }

        const ip = getClientIp(req);
        if ((await countRecent(BUCKET, ip, 60)) >= MAX_PER_HOUR) {
            return NextResponse.json(
                { error: "Recibimos muchas solicitudes seguidas. Escribinos por WhatsApp y lo registramos." },
                { status: 429, headers: { "Retry-After": "3600" } }
            );
        }

        await ensureSchema();
        const code = newCode();
        await pool.query(
            `INSERT INTO withdrawal_requests (code, id_order, name, email, phone, message)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [code, idOrder, name, email, phone || null, message || null]
        );
        await recordEvent(BUCKET, ip).catch(() => undefined);
        await sendWithdrawalEmail({ code, id_order: idOrder, name, email, phone, message });

        return NextResponse.json({ ok: true, code }, { status: 201 });
    } catch (error) {
        console.error("Error en POST /api/public/withdrawals:", error);
        return NextResponse.json(
            { error: "No pudimos registrar tu solicitud. Probá de nuevo o escribinos por WhatsApp." },
            { status: 500 }
        );
    }
}
