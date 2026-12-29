"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    AuthCard,
    AuthError,
    authButtonClass,
    authInputClass,
} from "@/components/features/auth/AuthCard";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Turnstile, turnstileConfigured } from "@/components/ui/Turnstile";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [turnstileToken, setTurnstileToken] = useState("");
    const [turnstileReset, setTurnstileReset] = useState(0);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        e.stopPropagation();
        setError("");

        if (turnstileConfigured && !turnstileToken) {
            setError("Completá la verificación de seguridad");
            return;
        }

        setLoading(true);

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, turnstileToken }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Error al iniciar sesión");
                setLoading(false);
                setTurnstileReset((n) => n + 1);
                return;
            }

            router.push("/admin");
            router.refresh();
        } catch {
            setError("Error de conexión");
            setLoading(false);
        }
    }

    return (
        <AuthCard title="Iniciar sesión" subtitle="Panel de administración">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="email" className="text-xs font-medium text-text-secondary block mb-1.5">
                        Email
                    </label>
                    <input
                        id="email"
                        type="email"
                        autoComplete="username"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        placeholder="admin@aimaaromas.com"
                        className={authInputClass}
                    />
                </div>

                <div>
                    <label htmlFor="password" className="text-xs font-medium text-text-secondary block mb-1.5">
                        Contraseña
                    </label>
                    <PasswordInput
                        id="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder="••••••••"
                        className={authInputClass}
                    />
                </div>

                <Turnstile onToken={setTurnstileToken} resetKey={turnstileReset} />

                {error && <AuthError>{error}</AuthError>}

                <button
                    type="submit"
                    disabled={loading}
                    className={authButtonClass}
                >
                    {loading ? "Ingresando..." : "Ingresar"}
                </button>
                <Link
                    href="/admin/recuperar"
                    className="block text-center text-sm text-text-secondary hover:text-text-primary"
                >
                    Olvidé mi contraseña
                </Link>
            </form>
        </AuthCard>
    );
}
