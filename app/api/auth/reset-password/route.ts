import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { replacePassword, verifyResetToken } from "@/lib/password-reset";
import { clearEvents, countRecent, getClientIp, recordEvent } from "@/lib/rate-limit";

const WINDOW_MINUTES = 15;
const MAX_FAILED_ATTEMPTS = 10;
const BUCKET = "reset_fail";

// POST /api/auth/reset-password - Guarda la contraseña nueva con el link del mail
export async function POST(req: NextRequest) {
    try {
        const { token, password } = await req.json();
        const ip = getClientIp(req);

        if ((await countRecent(BUCKET, ip, WINDOW_MINUTES)) >= MAX_FAILED_ATTEMPTS) {
            return NextResponse.json(
                { error: `Demasiados intentos. Esperá ${WINDOW_MINUTES} minutos y volvé a probar.` },
                { status: 429, headers: { "Retry-After": String(WINDOW_MINUTES * 60) } }
            );
        }

        if (typeof password !== "string" || password.length < 6) {
            return NextResponse.json(
                { error: "La contraseña debe tener al menos 6 caracteres" },
                { status: 400 }
            );
        }

        const user = typeof token === "string" ? await verifyResetToken(token) : null;
        if (!user || !(await replacePassword(user, await bcrypt.hash(password, 10)))) {
            await recordEvent(BUCKET, ip);
            return NextResponse.json(
                { error: "Este link venció o ya se usó. Pedí uno nuevo." },
                { status: 400 }
            );
        }

        // Si venía de fallar el ingreso, que pueda entrar ya con la contraseña nueva
        await clearEvents("login_fail", ip);
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error("Error en reset-password:", error);
        return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
    }
}
