"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alerta, Spinner } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { useSession } from "@/lib/session";

export function RegisterForm() {
  const router = useRouter();
  const { iniciarSesion } = useSession();

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  const registrar = async (
    evento: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    evento.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (password !== confirmacion) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setEnviando(true);

    try {
      const respuesta = await api.registrar({ nombre, email, password });
      iniciarSesion(respuesta);
      router.replace("/mis-reservas");
      router.refresh();
    } catch (errorSolicitud) {
      setError(
        errorSolicitud instanceof ApiError
          ? errorSolicitud.message
          : "No se pudo crear la cuenta.",
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div>
      <form onSubmit={registrar} className="space-y-4">
        {error && <Alerta>{error}</Alerta>}

        <div>
          <label htmlFor="nombre" className="etiqueta">
            Nombre completo
          </label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            autoComplete="name"
            required
            maxLength={120}
            value={nombre}
            onChange={(evento) => setNombre(evento.target.value)}
            className="campo"
            placeholder="Juan Pérez"
          />
        </div>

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
            maxLength={150}
            value={email}
            onChange={(evento) => setEmail(evento.target.value)}
            className="campo"
            placeholder="tu@correo.com"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="password" className="etiqueta">
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              value={password}
              onChange={(evento) => setPassword(evento.target.value)}
              className="campo"
              placeholder="Mínimo 8 caracteres"
            />
          </div>
          <div>
            <label htmlFor="confirmacion" className="etiqueta">
              Confirmar contraseña
            </label>
            <input
              id="confirmacion"
              name="confirmacion"
              type="password"
              autoComplete="new-password"
              required
              value={confirmacion}
              onChange={(evento) => setConfirmacion(evento.target.value)}
              className="campo"
              placeholder="Repite la contraseña"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="btn btn-primario w-full py-3"
        >
          {enviando ? (
            <>
              <Spinner className="size-4" />
              Creando cuenta...
            </>
          ) : (
            "Crear mi cuenta"
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        ¿Ya tienes una cuenta?{" "}
        <Link href="/login" className="enlace">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}
