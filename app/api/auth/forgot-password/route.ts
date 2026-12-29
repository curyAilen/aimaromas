import { NextRequest, NextResponse, after } from "next/server";
import { sendPasswordResetEmail } from "@/lib/email";
import { createResetToken, findActiveUserByEmail, RESET_MINUTES } from "@/lib/password-reset";
import { countRecent, getClientIp, recordEvent } from "@/lib/rate-limit";
import { getSiteUrl } from "@/lib/slug";
import { verifyTurnstile } from "@/lib/turnstile";

const WINDOW_MINUTES = 15;
const MAX_PER_IP = 5;
const MAX_PER_USER = 3;
const IP_BUCKET = "reset_request";
const USER_BUCKET = "reset_user";

// POST /api/auth/forgot-password - Manda el link para crear una contraseña nueva
export async function POST(req: NextRequest) {
    try {
        const { email, turnstileToken } = await req.json();
        const ip = getClientIp(req);

        if (typeof email !== "string" || !email.trim() || email.length > 254) {
            return NextResponse.json({ error: "Escribí tu email" }, { status: 400 });
        }

        if ((await countRecent(IP_BUCKET, ip, WINDOW_MINUTES)) >= MAX_PER_IP) {
            return NextResponse.json(
                { error: `Pediste varios links seguidos. Esperá ${WINDOW_MINUTES} minutos y volvé a probar.` },
                { status: 429, headers: { "Retry-After": String(WINDOW_MINUTES * 60) } }
            );
        }

        if (!(await verifyTurnstile(turnstileToken, ip))) {
            return NextResponse.json(
                { error: "No pudimos verificar que sos una persona. Recargá la página e intentá de nuevo." },
                { status: 400 }
            );
        }

        // No depende del email escrito, así que avisarlo no delata ninguna cuenta
        if (!process.env.RESEND_API_KEY) {
            console.error("Recupero de contraseña: falta RESEND_API_KEY.");
            return NextResponse.json(
                { error: "El envío de mails todavía no está configurado." },
                { status: 503 }
            );
        }

        await recordEvent(IP_BUCKET, ip);

        // Se busca y se envía después de responder: la respuesta es igual (y tarda
        // lo mismo) exista o no el email, para no delatar qué cuentas hay.
        after(async () => {
            try {
                const user = await findActiveUserByEmail(email);
                if (!user) return;

                const userKey = String(user.id_user);
                if ((await countRecent(USER_BUCKET, userKey, WINDOW_MINUTES)) >= MAX_PER_USER) return;
                await recordEvent(USER_BUCKET, userKey);

                const token = await createResetToken(user);
                await sendPasswordResetEmail({
                    to: user.email.trim(),
                    name: user.name,
                    url: `${getSiteUrl()}/admin/restablecer?token=${token}`,
                    minutes: RESET_MINUTES,
                });
            } catch (error) {
                console.error("No se pudo enviar el recupero de contraseña:", error);
            }
        });

        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error("Error en forgot-password:", error);
        return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
    }
}
