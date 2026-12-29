"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

/** Campo de contraseña con el "ojito" para ver u ocultar lo que se escribió. */
export function PasswordInput({ className = "", ...props }: PasswordInputProps) {
    const [visible, setVisible] = useState(false);
    const Icon = visible ? EyeOff : Eye;

    return (
        <div className="relative">
            <input
                {...props}
                type={visible ? "text" : "password"}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className={`${className} pr-12`}
            />
            <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
                aria-pressed={visible}
                className="absolute inset-y-0 right-0 w-11 flex items-center justify-center rounded-xl text-text-secondary hover:text-text-primary transition-colors"
            >
                <Icon size={18} aria-hidden="true" />
            </button>
        </div>
    );
}
