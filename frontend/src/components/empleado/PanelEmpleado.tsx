"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import {
  Alerta,
  BadgePago,
  BadgeReserva,
  Cargando,
  EstadoVacio,
  Modal,
  Spinner,
} from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { abrirComprobante } from "@/lib/files";
import {
  etiquetaEstadoReserva,
  formatearFechaCorta,
  formatearFechaLarga,
  formatearMoneda,
} from "@/lib/format";
import { useSession } from "@/lib/session";
import type {
  EstadoReserva,
  PagoEmpleado,
  Reserva,
} from "@/lib/types";

type Pestana = "pagos" | "reservas";

interface Decision {
  pago: PagoEmpleado;
  aprobado: boolean;
}

const ESTADOS: Array<{
  valor: EstadoReserva | "TODOS";
  etiqueta: string;
}> = [
  { valor: "TODOS", etiqueta: "Todos los estados" },
  { valor: "PENDIENTE_PAGO", etiqueta: "Pendiente de pago" },
  { valor: "PENDIENTE", etiqueta: "En revisión" },
  { valor: "ACEPTADO", etiqueta: "Aceptada" },
  { valor: "RECHAZADO", etiqueta: "Rechazada" },
  { valor: "CANCELADO", etiqueta: "Cancelada" },
];

export function PanelEmpleado() {
  const { sesion } = useSession();
  const token = sesion?.accessToken ?? "";

  const [pestana, setPestana] = useState<Pestana>("pagos");
  const [pagos, setPagos] = useState<PagoEmpleado[]>([]);
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [version, setVersion] = useState(0);
  const [decision, setDecision] = useState<Decision | null>(null);
  const [abriendoPagoId, setAbriendoPagoId] = useState<string | null>(
    null,
  );
  const [pagoAbiertoId, setPagoAbiertoId] = useState<string | null>(
    null,
  );

  const [estadoFiltro, setEstadoFiltro] = useState<
    EstadoReserva | "TODOS"
  >("TODOS");
  const [fechaFiltro, setFechaFiltro] = useState("");
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    if (!token) {
      return;
    }

    let activo = true;

    Promise.all([api.pagosPendientes(token), api.listarReservas({}, token)])
      .then(([pagosPendientes, reservasTodas]) => {
        if (activo) {
          setPagos(pagosPendientes);
          setReservas(reservasTodas);
          setError("");
        }
      })
      .catch((errorSolicitud) => {
        if (activo) {
          setError(
            errorSolicitud instanceof ApiError
              ? errorSolicitud.message
              : "No se pudo cargar la información del panel.",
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

  const reservasFiltradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return reservas.filter((reserva) => {
      if (
        estadoFiltro !== "TODOS" &&
        reserva.estado !== estadoFiltro
      ) {
        return false;
      }

      if (fechaFiltro && reserva.fecha !== fechaFiltro) {
        return false;
      }

      if (!texto) {
        return true;
      }

      return (
        reserva.codigo.toLowerCase().includes(texto) ||
        reserva.cancha.nombre.toLowerCase().includes(texto) ||
        reserva.cliente.nombre.toLowerCase().includes(texto) ||
        reserva.cliente.email.toLowerCase().includes(texto)
      );
    });
  }, [reservas, estadoFiltro, fechaFiltro, busqueda]);

  const resumen = useMemo(() => {
    const pendientes = reservas.filter(
      (reserva) => reserva.estado === "PENDIENTE",
    ).length;
    const aceptadas = reservas.filter(
      (reserva) => reserva.estado === "ACEPTADO",
    );
    const ingresos = aceptadas.reduce(
      (total, reserva) => total + reserva.total,
      0,
    );

    return {
      pagos: pagos.length,
      pendientes,
      aceptadas: aceptadas.length,
      ingresos,
    };
  }, [pagos, reservas]);

  const recargar = (): void => {
    setVersion((valor) => valor + 1);
  };

  const verComprobante = async (pagoId: string): Promise<void> => {
    setAbriendoPagoId(pagoId);
    setError("");

    try {
      await abrirComprobante(pagoId, token);
    } catch (errorSolicitud) {
      setError(
        errorSolicitud instanceof ApiError
          ? errorSolicitud.message
          : "No se pudo abrir el comprobante.",
      );
    } finally {
      setAbriendoPagoId(null);
    }
  };

  const limpiarFiltros = (): void => {
    setEstadoFiltro("TODOS");
    setFechaFiltro("");
    setBusqueda("");
  };

  return (
    <div className="contenedor py-10 sm:py-14">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="etiqueta-seccion">Administración</p>
          <h1 className="titulo-pagina mt-2">Panel de empleado</h1>
          <p className="subtitulo-pagina">
            Verifica comprobantes y supervisa las reservas del
            establecimiento.
          </p>
        </div>
        <Link
          href="/empleado/canchas"
          className="btn btn-secundario shrink-0"
        >
          Gestionar canchas
        </Link>
      </div>

      {mensaje && (
        <div className="mt-6">
          <Alerta tipo="exito">{mensaje}</Alerta>
        </div>
      )}

      {error && (
        <div className="mt-6">
          <Alerta>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => {
                  setCargando(true);
                  setError("");
                  recargar();
                }}
                className="btn btn-secundario btn-sm"
              >
                Reintentar
              </button>
            </div>
          </Alerta>
        </div>
      )}

      <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="tarjeta p-4">
          <p className="text-xs font-semibold text-slate-500">
            Pagos por verificar
          </p>
          <p className="mt-1 text-2xl font-black text-amber-600">
            {resumen.pagos}
          </p>
        </div>
        <div className="tarjeta p-4">
          <p className="text-xs font-semibold text-slate-500">
            Reservas en revisión
          </p>
          <p className="mt-1 text-2xl font-black text-sky-600">
            {resumen.pendientes}
          </p>
        </div>
        <div className="tarjeta p-4">
          <p className="text-xs font-semibold text-slate-500">
            Reservas aceptadas
          </p>
          <p className="mt-1 text-2xl font-black text-emerald-600">
            {resumen.aceptadas}
          </p>
        </div>
        <div className="tarjeta p-4">
          <p className="text-xs font-semibold text-slate-500">
            Total aceptado
          </p>
          <p className="mt-1 text-2xl text-brand-700">
            {formatearMoneda(resumen.ingresos)}
          </p>
        </div>
      </div>

      <div className="mt-7 flex gap-2  border border-brand-100 bg-white p-1.5">
        <button
          type="button"
          onClick={() => setPestana("pagos")}
          className={`flex-1 px-4 py-2.5 text-sm font-bold transition ${
            pestana === "pagos"
              ? "bg-brand-700 text-white"
              : "text-slate-600"
          }`}
        >
          Comprobantes
          <span
            className={`ml-2  px-2 py-0.5 text-xs ${
              pestana === "pagos"
                ? "bg-white/15 text-white"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {pagos.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setPestana("reservas")}
          className={`flex-1 px-4 py-2.5 text-sm font-bold transition ${
            pestana === "reservas"
              ? "bg-brand-700 text-white"
              : "text-slate-600"
          }`}
        >
          Reservas
          <span
            className={`ml-2  px-2 py-0.5 text-xs ${
              pestana === "reservas"
                ? "bg-white/15 text-white"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {reservas.length}
          </span>
        </button>
      </div>

      {cargando ? (
        <Cargando texto="Cargando información del panel..." />
      ) : pestana === "pagos" ? (
        <section className="mt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Comprobantes por verificar
            </h2>
            <button
              type="button"
              onClick={recargar}
              className="btn btn-secundario btn-sm"
            >
              Actualizar
            </button>
          </div>

          {pagos.length === 0 ? (
            <div className="mt-4">
              <EstadoVacio
                titulo="No hay pagos pendientes"
                descripcion="Todos los comprobantes enviados ya fueron verificados. Buen trabajo."
              />
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {pagos.map((pago) => {
                const detalleAbierto = pagoAbiertoId === pago.id;
                const panelId = `detalle-pago-${pago.id}`;

                return (
                  <article key={pago.id} className="tarjeta">
                    <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <BadgePago estado={pago.estado} />
                          <span className="text-[11px] font-semibold text-slate-400">
                            {formatearFechaCorta(
                              pago.createdAt.slice(0, 10),
                            )}
                          </span>
                        </div>
                        <h3 className="mt-2 text-lg font-bold text-slate-950">
                          {pago.reserva.cliente.nombre}
                        </h3>
                        <p className="mt-0.5 text-sm text-slate-500">
                          {pago.reserva.cancha.nombre} ·{" "}
                          {formatearFechaLarga(pago.reserva.fecha)}
                        </p>
                      </div>
                      <div className="flex flex-col gap-3 sm:items-end">
                        <p className="text-base text-slate-900">
                          {formatearMoneda(pago.monto)}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setPagoAbiertoId(
                              detalleAbierto ? null : pago.id,
                            )
                          }
                          aria-expanded={detalleAbierto}
                          aria-controls={panelId}
                          className="btn btn-secundario btn-sm w-full sm:w-auto"
                        >
                          {detalleAbierto
                            ? "Ocultar detalles"
                            : "Ver detalles"}
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className={`size-4 transition-transform ${
                              detalleAbierto ? "rotate-180" : ""
                            }`}
                            aria-hidden="true"
                          >
                            <path
                              d="m6 9 6 6 6-6"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>

                    <div
                      id={panelId}
                      hidden={!detalleAbierto}
                      className="border-t border-slate-100 p-5 sm:p-6"
                    >
                      <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-4 sm:grid-cols-3">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Reserva
                          </p>
                          <p className="mt-1 break-all font-mono text-xs font-semibold text-slate-700">
                            {pago.reserva.codigo}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Fecha de la reserva
                          </p>
                          <p className="mt-1 text-sm text-slate-900">
                            {formatearFechaLarga(pago.reserva.fecha)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Horario
                          </p>
                          <p className="mt-1 text-sm text-slate-900">
                            {pago.reserva.horaInicio} -{" "}
                            {pago.reserva.horaFin}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Cancha
                          </p>
                          <p className="mt-1 text-sm text-slate-900">
                            {pago.reserva.cancha.nombre}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Cliente
                          </p>
                          <p className="mt-1 text-sm text-slate-900">
                            {pago.reserva.cliente.nombre}
                          </p>
                          <p className="break-all text-xs text-slate-500">
                            {pago.reserva.cliente.email}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Monto
                          </p>
                          <p className="mt-1 text-sm text-slate-900">
                            {formatearMoneda(pago.monto)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-3 bg-brand-50/60 p-4 sm:grid-cols-2">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-700">
                            Estado del comprobante
                          </p>
                          <div className="mt-1">
                            <BadgePago estado={pago.estado} />
                          </div>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-700">
                            Enviado
                          </p>
                          <p className="mt-1 text-sm text-slate-900">
                            {formatearFechaCorta(
                              pago.createdAt.slice(0, 10),
                            )}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-700">
                            Referencia
                          </p>
                          <p className="mt-1 break-all text-sm text-slate-900">
                            {pago.referencia || "Sin referencia"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-700">
                            ID del comprobante
                          </p>
                          <p className="mt-1 break-all font-mono text-xs text-slate-600">
                            {pago.id}
                          </p>
                        </div>
                        {pago.verificadoPor && (
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-700">
                              Verificado por
                            </p>
                            <p className="mt-1 text-sm text-slate-900">
                              {pago.verificadoPor.nombre}
                            </p>
                            {pago.verificadoEn && (
                              <p className="text-xs text-slate-500">
                                {formatearFechaCorta(
                                  pago.verificadoEn.slice(0, 10),
                                )}
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      {pago.observacion && (
                        <div className="mt-4 border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                          <p className="text-[10px] font-bold uppercase tracking-wider">
                            Observación
                          </p>
                          <p className="mt-1 leading-6">
                            {pago.observacion}
                          </p>
                        </div>
                      )}

                      <div className="mt-5 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:flex-wrap">
                        <button
                          type="button"
                          onClick={() => verComprobante(pago.id)}
                          disabled={abriendoPagoId === pago.id}
                          className="btn btn-secundario btn-sm w-full sm:w-auto"
                        >
                          {abriendoPagoId === pago.id
                            ? "Abriendo..."
                            : "Ver comprobante"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDecision({ pago, aprobado: true })
                          }
                          className="btn btn-primario btn-sm w-full sm:w-auto"
                        >
                          Aprobar
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDecision({ pago, aprobado: false })
                          }
                          className="btn btn-sm w-full text-rose-600 sm:w-auto"
                        >
                          Rechazar
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <section className="mt-6">
          <div className="tarjeta p-4">
            <div className="grid gap-3 md:grid-cols-[1fr_0.8fr_0.8fr_auto]">
              <div>
                <label htmlFor="busqueda-reservas" className="etiqueta">
                  Buscar
                </label>
                <input
                  id="busqueda-reservas"
                  type="search"
                  value={busqueda}
                  onChange={(evento) => setBusqueda(evento.target.value)}
                  className="campo"
                  placeholder="Código, cliente o cancha"
                />
              </div>
              <div>
                <label htmlFor="estado-reservas" className="etiqueta">
                  Estado
                </label>
                <select
                  id="estado-reservas"
                  value={estadoFiltro}
                  onChange={(evento) =>
                    setEstadoFiltro(
                      evento.target.value as EstadoReserva | "TODOS",
                    )
                  }
                  className="campo"
                >
                  {ESTADOS.map((estado) => (
                    <option key={estado.valor} value={estado.valor}>
                      {estado.etiqueta}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="fecha-reservas" className="etiqueta">
                  Fecha
                </label>
                <input
                  id="fecha-reservas"
                  type="date"
                  value={fechaFiltro}
                  onChange={(evento) => setFechaFiltro(evento.target.value)}
                  className="campo"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="btn btn-secundario w-full md:w-auto"
                >
                  Limpiar
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              {reservasFiltradas.length} de {reservas.length} reservas
            </p>
            <button
              type="button"
              onClick={recargar}
              className="btn btn-secundario btn-sm"
            >
              Actualizar
            </button>
          </div>

          {reservasFiltradas.length === 0 ? (
            <div className="mt-3">
              <EstadoVacio
                titulo="Sin reservas para mostrar"
                descripcion="Ajusta los filtros o limpia la búsqueda para ver otras reservas."
                accion={
                  <button
                    type="button"
                    onClick={limpiarFiltros}
                    className="btn btn-secundario"
                  >
                    Limpiar filtros
                  </button>
                }
              />
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              {reservasFiltradas.map((reserva) => (
                <article
                  key={reserva.id}
                  className="tarjeta flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <BadgeReserva estado={reserva.estado} />
                      <span className="font-mono text-[11px] font-semibold text-slate-400">
                        {reserva.codigo}
                      </span>
                    </div>
                    <h3 className="mt-2 truncate text-base font-bold text-slate-900">
                      {reserva.cancha.nombre}
                    </h3>
                    <p className="mt-0.5 truncate text-sm text-slate-500">
                      {reserva.cliente.nombre} · {reserva.cliente.email}
                    </p>
                    {reserva.detalle && (
                      <p className="mt-1 text-xs font-semibold text-emerald-700">
                        Detalle {reserva.detalle.codigo}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-sm sm:min-w-[340px]">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Fecha
                      </p>
                      <p className="mt-0.5 font-semibold text-slate-700">
                        {formatearFechaCorta(reserva.fecha)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Horario
                      </p>
                      <p className="mt-0.5 font-semibold text-slate-700">
                        {reserva.horaInicio} - {reserva.horaFin}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Total
                      </p>
                      <p className="mt-0.5 text-slate-900">
                        {formatearMoneda(reserva.total)}
                      </p>
                    </div>
                  </div>

                  <span className="hidden text-[11px] text-slate-400 lg:block">
                    {etiquetaEstadoReserva(reserva.estado)}
                  </span>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {decision && (
        <VerificarPagoModal
          key={`${decision.pago.id}-${decision.aprobado}`}
          decision={decision}
          token={token}
          onCerrar={() => setDecision(null)}
          onVerificado={(texto) => {
            setDecision(null);
            setMensaje(texto);
            recargar();
          }}
        />
      )}
    </div>
  );
}

function VerificarPagoModal({
  decision,
  token,
  onCerrar,
  onVerificado,
}: {
  decision: Decision;
  token: string;
  onCerrar: () => void;
  onVerificado: (mensaje: string) => void;
}) {
  const [observacion, setObservacion] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const { pago, aprobado } = decision;

  const verificar = async (
    evento: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    evento.preventDefault();
    setError("");

    if (!aprobado && observacion.trim().length < 3) {
      setError("Escribe el motivo del rechazo.");
      return;
    }

    setEnviando(true);

    try {
      await api.verificarPago(
        pago.id,
        {
          aprobado,
          observacion: observacion.trim() || undefined,
        },
        token,
      );
      onVerificado(
        aprobado
          ? `Pago aprobado. La reserva ${pago.reserva.codigo} quedó confirmada.`
          : `Pago rechazado. La reserva ${pago.reserva.codigo} puede reenviar el comprobante.`,
      );
    } catch (errorSolicitud) {
      setError(
        errorSolicitud instanceof ApiError
          ? errorSolicitud.message
          : "No se pudo verificar el pago.",
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal
      abierto
      titulo={aprobado ? "Aprobar pago" : "Rechazar pago"}
      descripcion={`${pago.reserva.cliente.nombre} · ${formatearMoneda(pago.monto)}`}
      onCerrar={onCerrar}
    >
      <form onSubmit={verificar} className="space-y-4">
        {error && <Alerta>{error}</Alerta>}

        <div
          className={` border p-4 text-sm leading-6 ${
            aprobado
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {aprobado
            ? "Al aprobar, la reserva quedará confirmada y se generará el detalle para el cliente."
            : "Al rechazar, el cliente podrá corregir y reenviar un nuevo comprobante."}
        </div>

        <div>
          <label htmlFor="observacion" className="etiqueta">
            Observación{" "}
            <span className="font-normal text-slate-400">
              {aprobado ? "(opcional)" : "(obligatoria)"}
            </span>
          </label>
          <textarea
            id="observacion"
            rows={3}
            maxLength={500}
            value={observacion}
            onChange={(evento) => setObservacion(evento.target.value)}
            className="campo resize-none"
            placeholder={
              aprobado
                ? "Ej. Pago confirmado correctamente"
                : "Explica por qué no se acepta el comprobante"
            }
          />
          <p className="mt-1 text-right text-[11px] text-slate-400">
            {observacion.length}/500
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="submit"
            disabled={enviando}
            className={`btn flex-1 ${aprobado ? "btn-primario" : "btn-peligro"}`}
          >
            {enviando ? (
              <>
                <Spinner className="size-4" />
                Guardando...
              </>
            ) : aprobado ? (
              "Confirmar aprobación"
            ) : (
              "Confirmar rechazo"
            )}
          </button>
          <button
            type="button"
            onClick={onCerrar}
            disabled={enviando}
            className="btn btn-secundario"
          >
            Volver
          </button>
        </div>
      </form>
    </Modal>
  );
}
