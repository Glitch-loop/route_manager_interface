"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import { authenticate } from "@/app/login/actions";

type LoginFormProps = {
  destination: string;
};

export default function LoginForm({ destination }: LoginFormProps) {
  const router = useRouter();
  const [cellphone, setCellphone] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const trimmedCellphone = cellphone.trim();
    if (!trimmedCellphone || !password) {
      setError("Ingresa tu teléfono y contraseña.");
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      const authenticated = await authenticate(trimmedCellphone, password);
      if (!authenticated) {
        setError("No se pudo iniciar sesión. Revisa tus datos e inténtalo de nuevo.");
        return;
      }

      router.replace(destination);
      router.refresh();
    } catch {
      setError("No se pudo iniciar sesión. Inténtalo de nuevo.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex h-full w-full items-center justify-center p-6">
      <form onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-5 rounded-lg bg-white p-8 shadow">
        <div>
          <h1 className="text-2xl font-semibold">Iniciar sesión</h1>
          <p className="mt-2 text-sm text-gray-600">Ingresa tus credenciales para continuar.</p>
        </div>
        <label className="flex flex-col gap-2 text-sm font-medium">
          Teléfono
          <input
            type="tel"
            autoComplete="username"
            value={cellphone}
            onChange={(event) => setCellphone(event.target.value)}
            disabled={isSubmitting}
            required
            className="rounded border border-gray-300 px-3 py-2 text-base"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-medium">
          Contraseña
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isSubmitting}
            required
            className="rounded border border-gray-300 px-3 py-2 text-base"
          />
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-blue-700 px-4 py-2 font-medium text-white disabled:opacity-50"
        >
          {isSubmitting ? "Iniciando sesión..." : "Iniciar sesión"}
        </button>
      </form>
    </main>
  );
}
