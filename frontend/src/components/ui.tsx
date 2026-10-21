"use client";

import {
  useEffect,
  useId,
  type ReactNode,
} from "react";
import {
  claseEstadoPago,
  claseEstadoReserva,
  etiquetaEstadoPago,
  etiquetaEstadoReserva,
} from "@/lib/format";
import type { EstadoPago, EstadoReserva } from "@/lib/types";

export function Alerta({
  tipo = "error",
  children,
}: {
  tipo?: "error" | "exito" | "info";
  children: ReactNode;
}) {
  const estilos = {
    error: "border-rose-200 bg-rose-50 text-rose-800",
    exito: "border-emerald-200 bg-emerald-50 text-emerald-800",
    info: "border-brand-200 bg-brand-50 text-brand-900",
  };

  return (
    <div
      className={` border px-4 py-3 text-sm leading-6 ${estilos[tipo]}`}
      role={tipo === "error" ? "alert" : "status"}
    >
      {children}
    </div>
  );
}

export function Spinner({ className = "size-5" }: { className?: string }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="3"
        opacity=".2"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Cargando({ texto = "Cargando..." }: { texto?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-sm font-medium text-slate-500">
      <Spinner className="size-5 text-brand-700" />
      {texto}
    </div>
  );
}

export function EstadoVacio({
  titulo,
  descripcion,
  accion,
}: {
  titulo: string;
  descripcion: string;
  accion?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center  border border-dashed border-brand-200 bg-white/70 px-6 py-16 text-center">
      <span className="grid size-14 place-items-center  bg-brand-50 text-brand-700">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="size-7"
          aria-hidden="true"
        >
          <path
            d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M8 13h3M8 16h6"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <h3 className="mt-4 text-base font-bold text-slate-900">{titulo}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-6 text-slate-500">
        {descripcion}
      </p>
      {accion && <div className="mt-5">{accion}</div>}
    </div>
  );
}

export function BadgeReserva({ estado }: { estado: EstadoReserva }) {
  return (
    <span className={`badge ${claseEstadoReserva(estado)}`}>
      {etiquetaEstadoReserva(estado)}
    </span>
  );
}

export function BadgePago({ estado }: { estado: EstadoPago }) {
  return (
    <span className={`badge ${claseEstadoPago(estado)}`}>
      {etiquetaEstadoPago(estado)}
    </span>
  );
}

export function Modal({
  abierto,
  titulo,
  descripcion,
  onCerrar,
  children,
  ancho = "max-w-lg",
}: {
  abierto: boolean;
  titulo: string;
  descripcion?: string;
  onCerrar: () => void;
  children: ReactNode;
  ancho?: string;
}) {
  const tituloId = useId();

  useEffect(() => {
    if (!abierto) {
      return;
    }

    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const alPresionar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") {
        onCerrar();
      }
    };

    window.addEventListener("keydown", alPresionar);

    return () => {
      document.body.style.overflow = overflowAnterior;
      window.removeEventListener("keydown", alPresionar);
    };
  }, [abierto, onCerrar]);

  if (!abierto) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm sm:items-center"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) {
          onCerrar();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        className={`w-full ${ancho}  bg-white p-5  sm:p-6`}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id={tituloId}
              className="text-lg font-bold tracking-tight text-slate-900"
            >
              {titulo}
            </h2>
            {descripcion && (
              <p className="mt-1 text-sm leading-6 text-slate-500">
                {descripcion}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onCerrar}
            className="grid size-9 shrink-0 place-items-center bg-slate-100 text-slate-500 transition"
            aria-label="Cerrar"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="size-4"
              aria-hidden="true"
            >
              <path
                d="m6 6 12 12M18 6 6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
