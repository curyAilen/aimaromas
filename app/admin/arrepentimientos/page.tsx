import Link from "next/link";
import { redirect } from "next/navigation";
import type { RowDataPacket } from "mysql2";
import { getSession } from "@/lib/auth";
import { pool } from "@/lib/db";
import { ensureSchema } from "@/lib/schema";

interface WithdrawalRow extends RowDataPacket {
    id_request: number;
    code: string;
    id_order: number | null;
    name: string;
    email: string;
    phone: string | null;
    message: string | null;
    createdAt: Date;
    order_client: string | null;
}

export default async function ArrepentimientosPage() {
    if (!(await getSession())) redirect("/admin/login");

    await ensureSchema();
    const [rows] = await pool.query<WithdrawalRow[]>(
        `SELECT w.*, c.name AS order_client
         FROM withdrawal_requests w
         LEFT JOIN orders o ON o.id_order = w.id_order
         LEFT JOIN clients c ON c.id_client = o.id_client
         ORDER BY w.createdAt DESC, w.id_request DESC
         LIMIT 200`
    );

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div>
                <h1 className="text-2xl font-bold text-text-primary">Arrepentimientos</h1>
                <p className="text-sm text-text-secondary mt-1">
                    Solicitudes del botón de arrepentimiento. El código ya se le mostró a la clienta;
                    falta contactarla para coordinar la devolución.
                </p>
            </div>

            {rows.length === 0 ? (
                <div className="bg-white rounded-3xl shadow-card border border-gray-100/50 p-10 text-center text-sm text-text-secondary">
                    No hay solicitudes.
                </div>
            ) : (
                <ul className="space-y-3">
                    {rows.map((row) => (
                        <li
                            key={row.id_request}
                            className="bg-white rounded-2xl shadow-card border border-gray-100/50 p-5 text-sm space-y-2"
                        >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <p className="font-semibold text-text-primary">
                                    {row.name} · {row.code}
                                </p>
                                <p className="text-xs text-text-secondary">
                                    {new Date(row.createdAt).toLocaleString("es-AR", {
                                        timeZone: "America/Argentina/Buenos_Aires",
                                        dateStyle: "short",
                                        timeStyle: "short",
                                    })}
                                </p>
                            </div>
                            <p className="text-text-secondary break-words">
                                {row.email}
                                {row.phone && ` · ${row.phone}`}
                            </p>
                            <p className="text-text-secondary">
                                {row.id_order === null ? (
                                    "No indicó el número de pedido"
                                ) : row.order_client ? (
                                    <Link
                                        href={`/admin/pedidos/${row.id_order}`}
                                        className="text-accent-pink font-medium hover:underline"
                                    >
                                        Pedido #{row.id_order}, a nombre de {row.order_client}
                                    </Link>
                                ) : (
                                    `Indicó el pedido #${row.id_order}, que no existe`
                                )}
                            </p>
                            {row.message && (
                                <p className="text-text-primary whitespace-pre-line break-words">
                                    {row.message}
                                </p>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
