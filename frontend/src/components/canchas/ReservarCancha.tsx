"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Alerta, Cargando, Spinner } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import {
  etiquetaDia,
  fechaLocalISO,
  formatearFechaLarga,
  formatearMoneda,
  formatearHora,
  parseHora,
  resumenHorarios,
  sumarDias,
  sumarMinutos,
} from "@/lib/format";
import { useSession } from "@/lib/session";
import type {
  Cancha,
  Disponibilidad,
  Reserva,
} from "@/lib/types";

const DURACIONES = [1, 2, 3, 4];

function minutosActuales(): number {
  const ahora = new Date();
  return ahora.getHours() * 60 + ahora.getMinutes();
}

function calcularInicios(
  disponibilidad: Disponibilidad | null,
  duracionHoras: number,
  fecha: string,
): string[] {
  if (!disponibilidad) {
    return [];
  }

  const duracion = duracionHoras * 60;
  const esHoy = fecha === fechaLocalISO();
  const ahora = minutosActuales();
  const resultado = new Set<string>();

  for (const horario of disponibilidad.horarios) {
    const inicioHorario = parseHora(horario.horaInicio);
    const finHorario = parseHora(horario.horaFin);

    for (
      let inicio = inicioHorario;
      inicio + duracion <= finHorario;
      inicio += 60
    ) {
      if (esHoy && inicio <= ahora) {
        continue;
      }

      const fin = inicio + duracion;
      const seCruza = disponibilidad.reservasOcupadas.some(
        (ocupada) =>
          inicio < parseHora(ocupada.horaFin) &&
          fin > parseHora(ocupada.horaInicio),
      );

      if (!seCruza) {
        resultado.add(formatearHora(inicio));
      }
    }
  }

  return [...resultado].sort((a, b) => parseHora(a) - parseHora(b));
}

export function ReservarCancha() {
  const params = useParams<{ id: string }>();
  const canchaId = Array.isArray(params.id) ? params.id[0] : params.id;
  const { sesion } = useSession();
  const token = sesion?.accessToken ?? "";

  const hoy = fechaLocalISO();
  const [cancha, setCancha] = useState<Cancha | null>(null);
  const [disponibilidad, setDisponibilidad] =
    useState<Disponibilidad | null>(null);
  const [fecha, setFecha] = useState(hoy);
  const [duracion, setDuracion] = useState(1);
  const [inicio, setInicio] = useState("");
  const [cargandoCancha, setCargandoCancha] = useState(true);
  const [cargandoAgenda, setCargandoAgenda] = useState(true);
  const [errorCancha, setErrorCancha] = useState("");
  const [errorAgenda, setErrorAgenda] = useState("");
  const [errorReserva, setErrorReserva] = useState("");
  const [creando, setCreando] = useState(false);
  const [reservaCreada, setReservaCreada] = useState<Reserva | null>(
    null,
  );

  useEffect(() => {
    if (!token || !canchaId) {
      return;
    }

    let activo = true;

    api
      .obtenerCancha(canchaId, token)
      .then((respuesta) => {
        if (activo) {
          setCancha(respuesta);
          setErrorCancha("");
        }
      })
      .catch((errorSolicitud) => {
        if (activo) {
          setErrorCancha(
            errorSolicitud instanceof ApiError
              ? errorSolicitud.message
              : "No se pudo cargar la cancha.",
          );
        }
      })
      .finally(() => {
        if (activo) {
          setCargandoCancha(false);
        }
      });

    return () => {
      activo = false;
    };
  }, [canchaId, token]);

  useEffect(() => {
    if (!token || !canchaId) {
      return;
    }

    const controlador = new AbortController();

    api
      .disponibilidad(canchaId, fecha, token, controlador.signal)
      .then((respuesta) => {
        setDisponibilidad(respuesta);
        setErrorAgenda("");
      })
      .catch((errorSolicitud) => {
        if (
          errorSolicitud instanceof DOMException &&
          errorSolicitud.name === "AbortError"
        ) {
          return;
        }

        setDisponibilidad(null);
        setErrorAgenda(
          errorSolicitud instanceof ApiError
            ? errorSolicitud.message
            : "No se pudo consultar la disponibilidad.",
        );
      })
      .finally(() => {
        if (!controlador.signal.aborted) {
          setCargandoAgenda(false);
        }
      });

    return () => {
      controlador.abort();
    };
  }, [canchaId, fecha, token]);

  const opcionesInicio = useMemo(
    () => calcularInicios(disponibilidad, duracion, fecha),
    [disponibilidad, duracion, fecha],
  );

  const finSeleccionado = inicio
    ? sumarMinutos(inicio, duracion * 60)
    : "";

  const total = cancha ? cancha.precioHora * duracion : 0;

  const cambiarFecha = (nuevaFecha: string): void => {
    setInicio("");
    setFecha(nuevaFecha);
    setCargandoAgenda(true);
    setErrorAgenda("");
    setErrorReserva("");
  };

  const cambiarDuracion = (nuevaDuracion: number): void => {
    const opciones = calcularInicios(
      disponibilidad,
      nuevaDuracion,
      fecha,
    );

    if (inicio && !opciones.includes(inicio)) {
      setInicio("");
    }

    setDuracion(nuevaDuracion);
    setErrorReserva("");
  };

  const reservar = async (
    evento: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    evento.preventDefault();

    if (!canchaId || !inicio) {
      setErrorReserva("Selecciona una hora de inicio.");
      return;
    }

    setCreando(true);
    setErrorReserva("");

    try {
      const reserva = await api.crearReserva(
        {
          canchaId,
          fecha,
          horaInicio: inicio,
          horaFin: finSeleccionado,
        },
        token,
      );
      setReservaCreada(reserva);
    } catch (errorSolicitud) {
      setErrorReserva(
        errorSolicitud instanceof ApiError
          ? errorSolicitud.message
          : "No se pudo crear la reserva.",
      );
    } finally {
      setCreando(false);
    }
  };

  if (cargandoCancha) {
    return <Cargando texto="Cargando cancha..." />;
  }

  if (errorCancha || !cancha) {
    return (
      <div className="contenedor py-12">
        <Alerta>{errorCancha || "La cancha no existe."}</Alerta>
        <Link href="/canchas" className="btn btn-secundario mt-5">
          Volver a las canchas
        </Link>
      </div>
    );
  }

  if (reservaCreada) {
    return (
      <div className="contenedor py-12 sm:py-16">
        <div className="tarjeta mx-auto max-w-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-brand-800 to-brand-700 px-6 py-9 text-center text-white sm:px-10">
            <span className="mx-auto grid size-16 place-items-center  bg-white/15 ring-1 ring-white/20">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="size-8"
                aria-hidden="true"
              >
                <path
                  d="m5 12 4 4L19 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <h1 className="mt-5 text-2xl font-bold sm:text-3xl">
              ¡Reserva creada!
            </h1>
            <p className="mt-2 text-sm leading-6 text-brand-100">
              Ahora sube tu comprobante de pago para que el equipo la revise.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <div className="grid gap-4  bg-brand-50/70 p-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
                  Código
                </p>
                <p className="mt-1 font-mono text-sm font-bold text-slate-900">
                  {reservaCreada.codigo}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
                  Cancha
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {reservaCreada.cancha.nombre}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
                  Fecha y hora
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {formatearFechaLarga(reservaCreada.fecha)}
                </p>
                <p className="text-sm text-slate-500">
                  {reservaCreada.horaInicio} - {reservaCreada.horaFin}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
                  Total
                </p>
                <p className="mt-1 text-lg text-slate-900">
                  {formatearMoneda(reservaCreada.total)}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/mis-reservas"
                className="btn btn-primario flex-1 py-3"
              >
                Subir comprobante
              </Link>
              <Link
                href="/canchas"
                className="btn btn-secundario flex-1 py-3"
              >
                Reservar otra cancha
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const sinHorarios = !cargandoAgenda && !errorAgenda && opcionesInicio.length === 0;

  return (
    <div className="contenedor py-10 sm:py-14">
      <Link
        href="/canchas"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 transition hover:text-brand-900"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="size-4"
          aria-hidden="true"
        >
          <path
            d="M19 12H5m5 5-5-5 5-5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Volver a las canchas
      </Link>

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="etiqueta-seccion">Reserva tu horario</p>
          <h1 className="titulo-pagina mt-2">{cancha.nombre}</h1>
          <p className="subtitulo-pagina">
            {cancha.descripcion ||
              "Selecciona el día y la duración de tu partido."}
          </p>
        </div>
        <div className=" border border-brand-100 bg-white px-4 py-3 text-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Precio por hora
          </p>
          <p className="mt-0.5 text-lg text-brand-700">
            {formatearMoneda(cancha.precioHora)}
          </p>
        </div>
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
        <form onSubmit={reservar} className="tarjeta p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Elige fecha y hora
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {resumenHorarios(cancha.horarios)}
              </p>
            </div>
            <span className="badge bg-brand-50 text-brand-700">
              Cupos por hora
            </span>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-[1fr_1.2fr]">
            <div>
              <label htmlFor="fecha" className="etiqueta">
                Fecha
              </label>
              <input
                id="fecha"
                type="date"
                value={fecha}
                min={hoy}
                max={sumarDias(hoy, 60)}
                onChange={(evento) => cambiarFecha(evento.target.value)}
                className="campo"
                required
              />
            </div>

            <div>
              <span className="etiqueta">Duración</span>
              <div className="mt-1.5 grid grid-cols-4 gap-2">
                {DURACIONES.map((horas) => (
                  <button
                    key={horas}
                    type="button"
                    onClick={() => cambiarDuracion(horas)}
                    aria-pressed={duracion === horas}
                    className={`border px-2 py-2.5 text-sm font-bold transition ${
                      duracion === horas
                        ? "border-brand-700 bg-brand-700 text-white"
                        : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    {horas}h
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-end justify-between gap-3">
              <div>
                <span className="etiqueta">Hora de inicio</span>
                <p className="mt-1 text-xs text-slate-400">
                  {diaSemanaTexto(disponibilidad)}
                </p>
              </div>
              {disponibilidad &&
                disponibilidad.reservasOcupadas.length > 0 && (
                  <span className="text-xs text-slate-400">
                    {disponibilidad.reservasOcupadas.length} reserva(s)
                    ocupada(s)
                  </span>
                )}
            </div>

            {cargandoAgenda ? (
              <div className="mt-4 flex items-center gap-2  bg-slate-50 px-4 py-8 text-sm text-slate-500">
                <Spinner className="size-4 text-brand-700" />
                Consultando disponibilidad...
              </div>
            ) : errorAgenda ? (
              <div className="mt-4">
                <Alerta>{errorAgenda}</Alerta>
              </div>
            ) : sinHorarios ? (
              <div className="mt-4  border border-dashed border-brand-200 bg-brand-50/40 px-4 py-7 text-center">
                <p className="text-sm font-semibold text-slate-700">
                  No hay horarios disponibles para esta selección.
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Prueba con otra fecha o una duración menor.
                </p>
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {opcionesInicio.map((hora) => (
                  <button
                    key={hora}
                    type="button"
                    onClick={() => {
                      setInicio(hora);
                      setErrorReserva("");
                    }}
                    aria-pressed={inicio === hora}
                    className={`border px-2 py-2.5 text-sm font-bold transition ${
                      inicio === hora
                        ? "border-brand-700 bg-brand-700 text-white"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    {hora}
                  </button>
                ))}
              </div>
            )}
          </div>

          {errorReserva && (
            <div className="mt-5">
              <Alerta>{errorReserva}</Alerta>
            </div>
          )}

          <button
            type="submit"
            disabled={!inicio || creando || cargandoAgenda}
            className="btn btn-primario mt-6 w-full py-3"
          >
            {creando ? (
              <>
                <Spinner className="size-4" />
                Creando reserva...
              </>
            ) : (
              "Confirmar reserva"
            )}
          </button>
          <p className="mt-3 text-center text-xs leading-5 text-slate-400">
            La reserva queda pendiente hasta que el equipo apruebe tu
            comprobante de pago.
          </p>
        </form>

        <aside className="tarjeta p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-slate-900">
            Resumen de reserva
          </h2>

          <div className="mt-5 space-y-4 text-sm">
            <div className="flex items-start justify-between gap-3">
              <span className="text-slate-500">Cancha</span>
              <span className="text-right font-semibold text-slate-900">
                {cancha.nombre}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-slate-500">Fecha</span>
              <span className="text-right font-semibold text-slate-900">
                {formatearFechaLarga(fecha)}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-slate-500">Horario</span>
              <span className="text-right font-semibold text-slate-900">
                {inicio ? `${inicio} - ${finSeleccionado}` : "Por elegir"}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-slate-500">Duración</span>
              <span className="text-right font-semibold text-slate-900">
                {duracion} {duracion === 1 ? "hora" : "horas"}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-slate-500">Precio por hora</span>
              <span className="text-right text-slate-900">
                {formatearMoneda(cancha.precioHora)}
              </span>
            </div>
          </div>

          <div className="mt-5 flex items-end justify-between border-t border-brand-100 pt-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Total
              </p>
              <p className="mt-1 text-2xl text-brand-700">
                {formatearMoneda(total)}
              </p>
            </div>
            <span className=" bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
              {duracion * 60} min
            </span>
          </div>

          <div className="mt-5  bg-slate-50 p-4 text-xs leading-5 text-slate-500">
            Después de reservar podrás subir una imagen o PDF de tu
            comprobante desde <strong>Mis reservas</strong>.
          </div>
        </aside>
      </div>
    </div>
  );
}

function diaSemanaTexto(disponibilidad: Disponibilidad | null): string {
  if (!disponibilidad) {
    return "Selecciona una fecha para ver los horarios.";
  }

  return disponibilidad.horarios.length > 0
    ? `${etiquetaDia(disponibilidad.diaSemana)} con horarios disponibles`
    : `La cancha no atiende el ${etiquetaDia(disponibilidad.diaSemana).toLowerCase()}`;
}
