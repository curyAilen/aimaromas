import { SignJWT, decodeJwt, jwtVerify } from "jose";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "./db";
import { getJwtSecret } from "./env";

export const RESET_MINUTES = 30;

interface ResetUser extends RowDataPacket {
    id_user: number;
    email: string;
    name: string;
    password: string;
}

/**
 * El link se firma con JWT_SECRET + la contraseña cifrada actual. Así sirve una
 * sola vez sin guardar nada en la base: al cambiar la contraseña, la firma deja
 * de coincidir. Tampoco puede usarse como sesión, porque la clave es otra.
 */
async function resetKey(currentHash: string): Promise<Uint8Array> {
    const key = await crypto.subtle.importKey(
        "raw",
        new Uint8Array(getJwtSecret()),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"]
    );
    const data = new TextEncoder().encode(`password-reset:${currentHash}`);
    return new Uint8Array(await crypto.subtle.sign("HMAC", key, data));
}

export async function findActiveUserByEmail(email: string): Promise<ResetUser | null> {
    const [rows] = await pool.query<ResetUser[]>(
        `SELECT id_user, email, name, password FROM users
         WHERE LOWER(TRIM(email)) = ? AND active = 1 LIMIT 1`,
        [email.trim().toLowerCase()]
    );
    return rows[0] ?? null;
}

export async function createResetToken(user: ResetUser): Promise<string> {
    return new SignJWT({})
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(String(user.id_user))
        .setExpirationTime(`${RESET_MINUTES}m`)
        .sign(await resetKey(user.password));
}

/** Devuelve la usuaria dueña del link, o null si es inválido, venció o ya se usó. */
export async function verifyResetToken(token: string): Promise<ResetUser | null> {
    let id: number;
    try {
        id = Number(decodeJwt(token).sub);
    } catch {
        return null;
    }
    if (!Number.isSafeInteger(id) || id <= 0) return null;

    const [rows] = await pool.query<ResetUser[]>(
        "SELECT id_user, email, name, password FROM users WHERE id_user = ? AND active = 1 LIMIT 1",
        [id]
    );
    const user = rows[0];
    if (!user) return null;

    try {
        await jwtVerify(token, await resetKey(user.password), { algorithms: ["HS256"] });
        return user;
    } catch {
        return null;
    }
}

/** Guarda la contraseña nueva. false si otro pedido la cambió en el medio. */
export async function replacePassword(user: ResetUser, newHash: string): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
        "UPDATE users SET password = ?, updatedAt = NOW() WHERE id_user = ? AND password = ?",
        [newHash, user.id_user, user.password]
    );
    return result.affectedRows === 1;
}
