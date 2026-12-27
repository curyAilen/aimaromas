import type { Metadata } from "next";
import { WithdrawalForm } from "@/components/features/tienda/WithdrawalForm";

export const metadata: Metadata = {
    title: "Botón de arrepentimiento",
    description: "Pedí la devolución de tu compra en AIMA Aromas dentro de los 10 días corridos.",
    alternates: { canonical: "/arrepentimiento" },
};

export default function ArrepentimientoPage() {
    return (
        <div className="max-w-xl mx-auto px-4 py-8 md:py-12 space-y-8">
            <div className="space-y-3">
                <h1 className="text-2xl md:text-3xl font-bold text-text-primary">
                    Botón de arrepentimiento
                </h1>
                <p className="text-sm text-text-primary">
                    Podés arrepentirte de tu compra dentro de los <b>10 días corridos</b> desde que
                    la recibiste, sin dar motivos. Completá tus datos y te damos un código en el
                    momento.
                </p>
            </div>

            <WithdrawalForm />

            <div className="space-y-6 text-sm text-text-secondary">
                <section className="space-y-2">
                    <h2 className="text-base font-semibold text-text-primary">Cómo sigue</h2>
                    <p>
                        Te contactamos para coordinar la devolución. Vos ponés el producto a nuestra
                        disposición y los gastos de devolución corren por nuestra cuenta.
                    </p>
                </section>
                <section className="space-y-2">
                    <h2 className="text-base font-semibold text-text-primary">
                        Si llegó dañado o te enviamos otra cosa
                    </h2>
                    <p>
                        Escribinos por WhatsApp con foto y video de cómo llegó. Si te enviamos un
                        producto equivocado, al recibirlo de vuelta te mandamos el correcto con
                        prioridad máxima.
                    </p>
                </section>
                <section className="space-y-2">
                    <h2 className="text-base font-semibold text-text-primary">Excepciones</h2>
                    <p>
                        Son las que fija la ley: por ejemplo, productos ya usados o hechos según tus
                        especificaciones.
                    </p>
                    <p className="text-xs">
                        Ley 24.240 (art. 34), Código Civil y Comercial (arts. 1110 y 1116) y
                        Disposición 954/2025.
                    </p>
                </section>
            </div>
        </div>
    );
}
