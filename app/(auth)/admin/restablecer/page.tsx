import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/features/auth/ResetPasswordForm";

export const metadata: Metadata = {
    title: "Contraseña nueva",
    // El link lleva la clave de recupero: que no viaje a otros sitios
    referrer: "no-referrer",
};

export default async function ResetPasswordPage({
    searchParams,
}: {
    searchParams: Promise<{ token?: string | string[] }>;
}) {
    const { token } = await searchParams;
    return <ResetPasswordForm token={typeof token === "string" ? token : ""} />;
}
