"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alerta, Spinner } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { useSession } from "@/lib/session";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { iniciarSesion } = useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  const entrar = async (
    evento: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    evento.preventDefault();
    setError("");
    setEnviando(true);

    try {
      const respuesta = await api.login({ email, password });
      iniciarSesion(respuesta);

      const parametro = searchParams.get("redirect");
      const destinoSeguro =
        parametro?.startsWith("/") && !parametro.startsWith("//")
          ? parametro
          : null;
      const destino =
        destinoSeguro ??
        (respuesta.usuario.rol === "EMPLEADO"
          ? "/empleado"
          : "/mis-reservas");

      router.replace(destino);
      router.refresh();
    } catch (errorSolicitud) {
      setError(
        errorSolicitud instanceof ApiError
          ? errorSolicitud.message
          : "No se pudo iniciar sesión.",
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div>
      <form onSubmit={entrar} className="space-y-4">
        {error && <Alerta>{error}</Alerta>}

        <div>
          <label htmlFor="email" className="etiqueta">
            Correo electrónico
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(evento) => setEmail(evento.target.value)}
            className="campo"
            placeholder="tu@correo.com"
          />
        </div>

        <div>
          <label htmlFor="password" className="etiqueta">
            Contraseña
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(evento) => setPassword(evento.target.value)}
            className="campo"
            placeholder="Tu contraseña"
          />
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="btn btn-primario w-full py-3"
        >
          {enviando ? (
            <>
              <Spinner className="size-4" />
              Ingresando...
            </>
          ) : (
            "Iniciar sesión"
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        ¿Aún no tienes cuenta?{" "}
        <Link href="/registro" className="enlace">
          Regístrate gratis
        </Link>
      </p>
    </div>
  );
}
