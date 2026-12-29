import mysql from "mysql2/promise";
import { requireEnv } from "./env";

const globalForDb = globalThis as unknown as {
    pool: mysql.Pool | undefined;
};

/**
 * Conexión segura (TLS). Es opcional: solo se activa con DB_SSL=true
 * (o 1), así que Railway sigue funcionando igual sin tocar nada.
 * Los proveedores como TiDB Cloud la exigen. Se verifica el certificado
 * del servidor con las autoridades de confianza del sistema.
 */
function sslOption(): mysql.PoolOptions["ssl"] | undefined {
    const flag = (process.env.DB_SSL ?? "").trim().toLowerCase();
    if (flag !== "true" && flag !== "1") return undefined;
    return { minVersion: "TLSv1.2", rejectUnauthorized: true };
}

function createPool() {
    // Sin valores por defecto: las credenciales viven solo en .env / Vercel.
    return mysql.createPool({
        host: requireEnv("DB_HOST"),
        port: Number(requireEnv("DB_PORT")),
        user: requireEnv("DB_USER"),
        password: requireEnv("DB_PASSWORD"),
        database: requireEnv("DB_NAME"),
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        charset: "utf8mb4",
        ssl: sslOption(),
    });
}

function getPool(): mysql.Pool {
    return (globalForDb.pool ??= createPool());
}

/**
 * La conexión se arma recién con la primera consulta. Así `next build` puede
 * cargar las rutas sin las variables de la base (por ejemplo, en las vistas
 * previas de Vercel). Si faltan, el error aparece al consultar.
 */
export const pool = new Proxy({} as mysql.Pool, {
    get(_target, property) {
        const real = getPool();
        const value = Reflect.get(real, property, real);
        return typeof value === "function" ? value.bind(real) : value;
    },
});
