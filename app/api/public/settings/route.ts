import { NextResponse } from "next/server";
import { ensureSchema } from "@/lib/schema";
import { getSettings, PUBLIC_SETTING_KEYS } from "@/lib/settings";

// GET /api/public/settings
// Solo datos que puede ver cualquier visitante (envío y WhatsApp). Nunca el email del aviso.
export async function GET() {
    try {
        await ensureSchema();
        const settings = await getSettings(PUBLIC_SETTING_KEYS);
        // getSettings completa las claves no pedidas con valores por defecto: acá van solo las públicas
        const visible = Object.fromEntries(PUBLIC_SETTING_KEYS.map((key) => [key, settings[key]]));
        return NextResponse.json({ settings: visible });
    } catch (error) {
        console.error("Error en GET /api/public/settings:", error);
        return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
    }
}
