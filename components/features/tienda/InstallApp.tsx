"use client";

import { useState, useSyncExternalStore } from "react";
import { Download, X } from "lucide-react";

interface InstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Platform = "prompt" | "ios" | "in-app" | "other" | "hidden";

const DISMISSED_KEY = "aima_install_dismissed";

// El navegador avisa una sola vez que se puede instalar, a veces antes de que se
// dibuje el botón: por eso se guarda acá y no dentro del componente.
let promptEvent: InstallPromptEvent | null = null;
let installed = false;
let dismissedNow = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

if (typeof window !== "undefined") {
    window.addEventListener("beforeinstallprompt", (event) => {
        event.preventDefault();
        promptEvent = event as InstallPromptEvent;
        notify();
    });
    window.addEventListener("appinstalled", () => {
        installed = true;
        promptEvent = null;
        notify();
    });
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

function getPlatform(): Platform {
    const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (installed || standalone) return "hidden";
    if (promptEvent) return "prompt";
    const ua = navigator.userAgent;
    // Dentro de Instagram o Facebook no se puede instalar: hay que abrir el navegador
    if (/Instagram|FBAN|FBAV/.test(ua)) return "in-app";
    if (/iPhone|iPad|iPod/.test(ua)) return "ios";
    return "other";
}

function isDismissed(): boolean {
    if (dismissedNow) return true;
    try {
        return localStorage.getItem(DISMISSED_KEY) !== null;
    } catch {
        return false;
    }
}

const STEPS: Record<"ios" | "in-app" | "other", string> = {
    ios: "Tocá el botón Compartir del navegador y elegí “Agregar a inicio”.",
    "in-app":
        "Abrí el menú de arriba a la derecha, elegí abrir en el navegador y desde ahí agregala a tu pantalla de inicio.",
    other: "Abrí el menú del navegador y elegí “Instalar app” o “Agregar a pantalla principal”.",
};

/**
 * Invitación a instalar la tienda en el celular. Si ya está instalada no aparece.
 * `dismissible` agrega la cruz para ocultarla (en la portada).
 */
export function InstallApp({
    dismissible = false,
    title = "Tené AIMA en tu celular",
    icon = "/icons/icon-192.png",
}: {
    dismissible?: boolean;
    title?: string;
    icon?: string;
}) {
    const platform = useSyncExternalStore<Platform>(subscribe, getPlatform, () => "hidden");
    const dismissed = useSyncExternalStore(subscribe, isDismissed, () => true);
    const [showSteps, setShowSteps] = useState(false);

    if (platform === "hidden" || (dismissible && dismissed)) return null;

    async function install() {
        if (!promptEvent) {
            setShowSteps((shown) => !shown);
            return;
        }
        const event = promptEvent;
        promptEvent = null; // cada aviso sirve una sola vez
        await event.prompt();
        await event.userChoice;
        notify();
    }

    function dismiss() {
        dismissedNow = true;
        try {
            localStorage.setItem(DISMISSED_KEY, "1");
        } catch {
            // sin almacenamiento, queda oculto hasta recargar
        }
        notify();
    }

    return (
        <section
            aria-label="Instalar la app"
            className="md:hidden bg-white rounded-2xl border border-gray-100 p-3"
        >
            <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={icon}
                    alt=""
                    width={44}
                    height={44}
                    className="w-11 h-11 rounded-xl flex-none"
                />
                <p className="flex-1 min-w-0 text-sm font-semibold text-text-primary leading-snug">
                    {title}
                </p>
                <button
                    type="button"
                    onClick={install}
                    aria-expanded={platform === "prompt" ? undefined : showSteps}
                    className="flex-none h-11 px-4 rounded-full bg-text-primary text-white text-sm font-semibold flex items-center gap-2 active:scale-95 transition-transform"
                >
                    <Download className="w-4 h-4" />
                    Instalar
                </button>
                {dismissible && (
                    <button
                        type="button"
                        onClick={dismiss}
                        aria-label="Ocultar"
                        className="flex-none w-8 h-11 -mr-1 flex items-center justify-center text-gray-500"
                    >
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>
            {showSteps && platform !== "prompt" && (
                <p role="status" className="mt-3 pt-3 border-t border-gray-100 text-sm text-text-primary">
                    {STEPS[platform]}
                </p>
            )}
        </section>
    );
}
