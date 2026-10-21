"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Alerta, Cargando, EstadoVacio } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import {
  formatearMoneda,
  resumenHorarios,
} from "@/lib/format";
import { useSession } from "@/lib/session";
import type { Cancha } from "@/lib/types";

export function CanchasCliente() {
  const { sesion } = useSession();
  const token = sesion?.accessToken ?? "";

  const [canchas, setCanchas] = useState<Cancha[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!token) {
      return;
    }

    let activo = true;

    api
      .listarCanchas(token)
      .then((respuesta) => {
        if (activo) {
          setCanchas(respuesta.filter((cancha) => cancha.activa));
          setError("");
        }
      })
      .catch((errorSolicitud) => {
        if (activo) {
          setError(
            errorSolicitud instanceof ApiError
              ? errorSolicitud.message
              : "No se pudieron cargar las canchas.",
          );
        }
      })
      .finally(() => {
        if (activo) {
          setCargando(false);
        }
      });

    return () => {
      activo = false;
    };
  }, [token, version]);

  const canchasFiltradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    if (!texto) {
      return canchas;
    }

    return canchas.filter(
      (cancha) =>
        cancha.nombre.toLowerCase().includes(texto) ||
        cancha.descripcion?.toLowerCase().includes(texto),
    );
  }, [canchas, busqueda]);

  const reintentar = () => {
    setCargando(true);
    setError("");
    setVersion((valor) => valor + 1);
  };

  return (
    <div className="contenedor py-10 sm:py-14">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="etiqueta-seccion">Elige dónde jugar</p>
          <h1 className="titulo-pagina mt-2">Canchas disponibles</h1>
          <p className="subtitulo-pagina">
            Revisa el precio por hora y los horarios de atención antes de
            reservar.
          </p>
        </div>

        <label className="relative block w-full sm:w-72">
          <span className="sr-only">Buscar cancha</span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          >
            <circle
              cx="11"
              cy="11"
              r="6.5"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <path
              d="m16 16 4 4"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <input
            type="search"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
            placeholder="Buscar por nombre..."
            className="campo mt-0 pl-10"
          />
        </label>
      </div>

      {error && (
        <div className="mt-6">
          <Alerta>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>{error}</span>
              <button
                type="button"
                onClick={reintentar}
                className="btn btn-secundario btn-sm"
              >
                Reintentar
              </button>
            </div>
          </Alerta>
        </div>
      )}

      {cargando ? (
        <Cargando texto="Buscando canchas disponibles..." />
      ) : canchasFiltradas.length === 0 ? (
        <div className="mt-8">
          <EstadoVacio
            titulo={busqueda ? "No encontramos coincidencias" : "No hay canchas disponibles"}
            descripcion={
              busqueda
                ? "Prueba con otro nombre o limpia la búsqueda."
                : "El equipo aún no ha publicado canchas activas. Vuelve pronto."
            }
            accion={
              busqueda ? (
                <button
                  type="button"
                  onClick={() => setBusqueda("")}
                  className="btn btn-secundario"
                >
                  Limpiar búsqueda
                </button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {canchasFiltradas.map((cancha) => (
            <article
              key={cancha.id}
              className="tarjeta flex flex-col overflow-hidden transition hover:border-brand-200"
            >
              <div className="relative h-32 overflow-hidden bg-gradient-to-br from-brand-800 via-brand-700 to-brand-600">
                <div
                  className="absolute -right-8 -top-10 size-36  border-[18px] border-white/10"
                  aria-hidden="true"
                />
                <div
                  className="absolute -bottom-12 left-8 size-28  bg-brand-300/20 blur-xl"
                  aria-hidden="true"
                />
                <div className="relative flex h-full items-end justify-between p-5">
                  <span className="grid size-11 place-items-center  bg-white/15 text-white ring-1 ring-white/20">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="size-6"
                      aria-hidden="true"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="8.5"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      />
                      <path
                        d="m12 7.5 3 2.2-1.1 3.5h-3.8L9 9.7l3-2.2ZM9 9.7l-2.7.2M15 9.7l2.7.2M10.1 13.2l-1.7 2.2M13.9 13.2l1.7 2.2M12 15.5v2"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <span className=" bg-white/15 px-3 py-1 text-xs font-bold text-white backdrop-blur">
                    Disponible
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-lg font-bold text-slate-950">
                  {cancha.nombre}
                </h2>
                <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
                  {cancha.descripcion ||
                    "Cancha lista para tu próximo partido."}
                </p>

                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-start gap-2 text-slate-600">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="mt-0.5 size-4 shrink-0 text-brand-600"
                      aria-hidden="true"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="8"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      />
                      <path
                        d="M12 7v5l3 2"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span>{resumenHorarios(cancha.horarios)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="size-4 shrink-0 text-brand-600"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5v-9ZM4 10h16"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {formatearMoneda(cancha.precioHora)} por hora
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Desde
                    </p>
                    <p className="text-lg text-slate-900">
                      {formatearMoneda(cancha.precioHora)}
                      <span className="text-xs font-medium text-slate-400">
                        {" "}
                        / hora
                      </span>
                    </p>
                  </div>
                  <Link
                    href={`/canchas/${cancha.id}`}
                    className="btn btn-primario btn-sm"
                  >
                    Reservar
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
