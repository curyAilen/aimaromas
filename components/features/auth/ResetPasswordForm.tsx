"use client";

import { useState } from "react";
import Link from "next/link";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { AuthCard, AuthError, authButtonClass, authInputClass } from "./AuthCard";

export function ResetPasswordForm({ token }: { token: string }) {
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        if (password !== confirm) {
            setError("Las contraseñas no coinciden");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/auth/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token, password }),
            });
            const data = await res.json();
            if (res.ok) setDone(true);
            else setError(data.error || "No pudimos guardar la contraseña");
        } catch {
            setError("Error de conexión");
        }
        setLoading(false);
    }

    if (done) {
        return (
            <AuthCard title="¡Listo!" subtitle="Ya guardamos tu contraseña nueva">
                <Link href="/admin/login" className={`${authButtonClass} block text-center`}>
                    Iniciar sesión
                </Link>
            </AuthCard>
        );
    }

    return (
        <AuthCard title="Contraseña nueva" subtitle="Tiene que tener al menos 6 caracteres">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label
                        htmlFor="password"
                        className="text-xs font-medium text-text-secondary block mb-1.5"
                    >
                        Contraseña nueva
                    </label>
                    <PasswordInput
                        id="password"
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                        className={authInputClass}
                    />
                </div>
                <div>
                    <label
                        htmlFor="confirm"
                        className="text-xs font-medium text-text-secondary block mb-1.5"
                    >
                        Repetila
                    </label>
                    <PasswordInput
                        id="confirm"
                        autoComplete="new-password"
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        required
                        minLength={6}
                        className={authInputClass}
                    />
                </div>

                {error && <AuthError>{error}</AuthError>}

                <button type="submit" disabled={loading} className={authButtonClass}>
                    {loading ? "Guardando..." : "Guardar contraseña"}
                </button>
                <Link
                    href="/admin/recuperar"
                    className="block text-center text-sm text-text-secondary hover:text-text-primary"
                >
                    Pedir otro link
                </Link>
            </form>
        </AuthCard>
    );
}
