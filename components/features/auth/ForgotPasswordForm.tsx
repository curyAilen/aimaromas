"use client";

import { useState } from "react";
import Link from "next/link";
import { Turnstile, turnstileConfigured } from "@/components/ui/Turnstile";
import { AuthCard, AuthError, authButtonClass, authInputClass } from "./AuthCard";

export function ForgotPasswordForm() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [turnstileToken, setTurnstileToken] = useState("");
    const [turnstileReset, setTurnstileReset] = useState(0);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        if (turnstileConfigured && !turnstileToken) {
            setError("Completá la verificación de seguridad");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, turnstileToken }),
            });
            const data = await res.json();
            if (res.ok) {
                setSent(true);
            } else {
                setError(data.error || "No pudimos enviar el mail");
                setTurnstileReset((n) => n + 1);
            }
        } catch {
            setError("Error de conexión");
        }
        setLoading(false);
    }

    if (sent) {
        return (
            <AuthCard title="Revisá tu mail" subtitle="El link vence en 30 minutos">
                <p role="status" className="text-sm text-text-primary text-center mb-6">
                    Si <b className="break-all">{email.trim()}</b> tiene acceso al panel, te va a
                    llegar un link para crear una contraseña nueva. Si no lo ves, buscá en spam.
                </p>
                <Link href="/admin/login" className={`${authButtonClass} block text-center`}>
                    Volver a iniciar sesión
                </Link>
            </AuthCard>
        );
    }

    return (
        <AuthCard
            title="Olvidé mi contraseña"
            subtitle="Escribí tu email y te mandamos un link para crear una nueva"
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label
                        htmlFor="email"
                        className="text-xs font-medium text-text-secondary block mb-1.5"
                    >
                        Email
                    </label>
                    <input
                        id="email"
                        type="email"
                        autoComplete="username"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className={authInputClass}
                    />
                </div>

                <Turnstile onToken={setTurnstileToken} resetKey={turnstileReset} />

                {error && <AuthError>{error}</AuthError>}

                <button type="submit" disabled={loading} className={authButtonClass}>
                    {loading ? "Enviando..." : "Enviarme el link"}
                </button>
                <Link
                    href="/admin/login"
                    className="block text-center text-sm text-text-secondary hover:text-text-primary"
                >
                    Volver a iniciar sesión
                </Link>
            </form>
        </AuthCard>
    );
}
