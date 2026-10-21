"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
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
import {
  abrirComprobante,
  abrirDetalleReservaPdf,
} from "@/lib/files";
import {
  formatearFechaCorta,
  formatearFechaLarga,
  formatearMoneda,
} from "@/lib/format";
import { useSession } from "@/lib/session";
import type {
  EstadoReserva,
  Reserva,
} from "@/lib/types";

const FILTROS: Array<{
  valor: EstadoReserva | "TODAS";
  etiqueta: string;
}> = [
  { valor: "TODAS", etiqueta: "Todas" },
  { valor: "PENDIENTE_PAGO", etiqueta: "Por pagar" },
  { valor: "PENDIENTE", etiqueta: "En revisión" },
  { valor: "ACEPTADO", etiqueta: "Aceptadas" },
  { valor: "RECHAZADO", etiqueta: "Rechazadas" },
  { valor: "CANCELADO", etiqueta: "Canceladas" },
];

const TIPOS_COMPROBANTE = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const EXTENSIONES_COMPROBANTE = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".pdf",
]);

const TAMANIO_MAXIMO = 5 * 1024 * 1024;

function puedeSubir(reserva: Reserva): boolean {
  return (
    reserva.estado === "PENDIENTE_PAGO" ||
    reserva.estado === "RECHAZADO"
  );
}

export function MisReservasCliente() {
  const { sesion } = useSession();
  const token = sesion?.accessToken ?? "";
  const searchParams = useSearchParams();
  const codigoCreado = searchParams.get("creada");

  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [filtro, setFiltro] = useState<EstadoReserva | "TODAS">(
    "TODAS",
  );
  const [version, setVersion] = useState(0);
  const [reservaParaComprobante, setReservaParaComprobante] =
    useState<Reserva | null>(null);
  const [cancelandoId, setCancelandoId] = useState<string | null>(
    null,
  );
  const [abriendoPagoId, setAbriendoPagoId] = useState<string | null>(
    null,
  );
  const [abriendoDetalleId, setAbriendoDetalleId] = useState<
    string | null
  >(null);
  const [reservaAbiertaCodigo, setReservaAbiertaCodigo] = useState<
    string | null
  >(codigoCreado);

  useEffect(() => {
    if (!token) {
      return;
    }

    let activo = true;

    api
      .misReservas(token)
      .then((respuesta) => {
        if (activo) {
          setReservas(respuesta);
          setError("");
        }
      })
      .catch((errorSolicitud) => {
        if (activo) {
          setError(
            errorSolicitud instanceof ApiError
              ? errorSolicitud.message
              : "No se pudieron cargar tus reservas.",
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

  const reservasFiltradas = useMemo(
    () =>
      filtro === "TODAS"
        ? reservas
        : reservas.filter((reserva) => reserva.estado === filtro),
    [reservas, filtro],
  );

  const recargar = (): void => {
    setVersion((valor) => valor + 1);
  };

  const confirmarCancelacion = async (
    reserva: Reserva,
  ): Promise<void> => {
    const confirmado = window.confirm(
      `¿Cancelar la reserva ${reserva.codigo}? Esta acción no se puede deshacer.`,
    );

    if (!confirmado) {
      return;
    }

    setCancelandoId(reserva.id);
    setError("");
    setMensaje("");

    try {
      await api.cancelarReserva(reserva.id, token);
      setMensaje(`La reserva ${reserva.codigo} fue cancelada.`);
      recargar();
    } catch (errorSolicitud) {
      setError(
        errorSolicitud instanceof ApiError
          ? errorSolicitud.message
          : "No se pudo cancelar la reserva.",
      );
    } finally {
      setCancelandoId(null);
    }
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

  const verDetallePdf = async (reservaId: string): Promise<void> => {
    setAbriendoDetalleId(reservaId);
    setError("");

    try {
      await abrirDetalleReservaPdf(reservaId, token);
    } catch (errorSolicitud) {
      setError(
        errorSolicitud instanceof ApiError
          ? errorSolicitud.message
          : "No se pudo abrir el detalle de la reserva en PDF.",
      );
    } finally {
      setAbriendoDetalleId(null);
    }
  };

  return (
    <div className="contenedor py-10 sm:py-14">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="etiqueta-seccion">Tu actividad</p>
          <h1 className="titulo-pagina mt-2">Mis reservas</h1>
          <p className="subtitulo-pagina">
            Revisa el estado de tus partidos, sube comprobantes y consulta
            tus pagos.
          </p>
        </div>
        <Link href="/canchas" className="btn btn-primario shrink-0">
          Nueva reserva
        </Link>
      </div>

      {codigoCreado && (
        <div className="mt-6">
          <Alerta tipo="exito">
            <strong>Reserva {codigoCreado} creada.</strong> Ahora sube el
            comprobante de pago para que el equipo pueda verificarla.
          </Alerta>
        </div>
      )}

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

      <div className="mt-7 grid grid-cols-2 gap-2 sm:flex sm:overflow-x-auto sm:pb-1">
        {FILTROS.map((item) => {
          const cantidad =
            item.valor === "TODAS"
              ? reservas.length
              : reservas.filter(
                  (reserva) => reserva.estado === item.valor,
                ).length;

          return (
            <button
              key={item.valor}
              type="button"
              onClick={() => {
                setFiltro(item.valor);
                setReservaAbiertaCodigo(null);
              }}
              className={`w-full border px-3.5 py-2 text-xs font-bold transition sm:w-auto sm:shrink-0 ${
                filtro === item.valor
                  ? "border-brand-700 bg-brand-700 text-white"
                  : "border-brand-100 bg-white text-slate-600"
              }`}
            >
              {item.etiqueta}
              <span
                className={`ml-1.5 ${
                  filtro === item.valor
                    ? "text-brand-100"
                    : "text-slate-400"
                }`}
              >
                {cantidad}
              </span>
            </button>
          );
        })}
      </div>

      {cargando ? (
        <Cargando texto="Cargando tus reservas..." />
      ) : reservasFiltradas.length === 0 ? (
        <div className="mt-7">
          <EstadoVacio
            titulo={
              reservas.length === 0
                ? "Aún no tienes reservas"
                : "No hay reservas en este estado"
            }
            descripcion={
              reservas.length === 0
                ? "Elige una cancha, selecciona tu horario y empieza a jugar."
                : "Prueba con otro filtro para ver tus reservas."
            }
            accion={
              reservas.length === 0 ? (
                <Link href="/canchas" className="btn btn-primario">
                  Ver canchas
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setFiltro("TODAS")}
                  className="btn btn-secundario"
                >
                  Ver todas
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="mt-7 space-y-3">
          {reservasFiltradas.map((reserva) => {
            const pagoActual = reserva.pagoActual;
            const puedeCancelar = [
              "PENDIENTE_PAGO",
              "PENDIENTE",
              "RECHAZADO",
            ].includes(reserva.estado);
            const detalleAbierto =
              reservaAbiertaCodigo === reserva.codigo;
            const panelId = `detalle-reserva-${reserva.id}`;

            return (
              <article key={reserva.id} className="tarjeta">
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                  <div className="min-w-0">
                    <BadgeReserva estado={reserva.estado} />
                    <h2 className="mt-2 text-lg font-bold text-slate-950">
                      {reserva.cancha.nombre}
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-500">
                      {formatearFechaLarga(reserva.fecha)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setReservaAbiertaCodigo(
                        detalleAbierto ? null : reserva.codigo,
                      )
                    }
                    aria-expanded={detalleAbierto}
                    aria-controls={panelId}
                    className="btn btn-secundario btn-sm w-full sm:w-auto"
                  >
                    {detalleAbierto ? "Ocultar detalles" : "Ver detalles"}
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

                <div
                  id={panelId}
                  hidden={!detalleAbierto}
                  className="border-t border-slate-100 p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                    <span className="text-xs font-semibold text-slate-500">
                      Código de reserva
                    </span>
                    <span className="break-all font-mono text-xs font-semibold text-slate-700">
                      {reserva.codigo}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 bg-brand-50/60 p-4 sm:grid-cols-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-brand-700">
                      Horario
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {reserva.horaInicio} - {reserva.horaFin}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-brand-700">
                      Duración
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {reserva.horas}{" "}
                      {reserva.horas === 1 ? "hora" : "horas"}
                    </p>
                  </div>
                  <div className="col-span-2 text-left sm:col-span-1 sm:text-right">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-brand-700">
                      Total
                    </p>
                    <p className="mt-1 text-sm text-slate-900">
                      {formatearMoneda(reserva.total)}
                    </p>
                  </div>
                </div>

                {pagoActual && (
                  <div className="mt-4  border border-slate-100 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-500">
                          Pago actual
                        </span>
                        <BadgePago estado={pagoActual.estado} />
                      </div>
                      <button
                        type="button"
                        onClick={() => verComprobante(pagoActual.id)}
                        disabled={abriendoPagoId === pagoActual.id}
                        className="text-xs font-bold text-brand-700 transition disabled:opacity-60"
                      >
                        {abriendoPagoId === pagoActual.id
                          ? "Abriendo..."
                          : "Ver comprobante"}
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">
                      <span>
                        Monto: {formatearMoneda(pagoActual.monto)}
                      </span>
                      {pagoActual.referencia && (
                        <span>Ref: {pagoActual.referencia}</span>
                      )}
                    </div>
                    {pagoActual.observacion && (
                      <p
                        className={`mt-2  px-3 py-2 text-xs leading-5 ${
                          pagoActual.estado === "RECHAZADO"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-slate-50 text-slate-600"
                        }`}
                      >
                        {pagoActual.observacion}
                      </p>
                    )}
                  </div>
                )}

                {reserva.detalle && (
                  <div className="mt-4  border border-emerald-200 bg-emerald-50/70 p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="size-4"
                        aria-hidden="true"
                      >
                        <path
                          d="m5 12 4 4L19 6"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      Reserva confirmada
                    </div>
                    <p className="mt-1 break-words text-xs leading-5 text-emerald-700">
                      Detalle {reserva.detalle.codigo} generado el{" "}
                      {new Intl.DateTimeFormat("es-CO", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(reserva.detalle.generadoEn))}
                      . Presenta este código al llegar a la cancha.
                    </p>
                    <button
                      type="button"
                      onClick={() => verDetallePdf(reserva.id)}
                      disabled={abriendoDetalleId === reserva.id}
                      className="btn btn-primario btn-sm mt-3"
                    >
                      {abriendoDetalleId === reserva.id ? (
                        <>
                          <Spinner className="size-3.5" />
                          Generando PDF...
                        </>
                      ) : (
                        <>
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="size-4"
                            aria-hidden="true"
                          >
                            <path
                              d="M7 3.5h7l4 4V21H7V3.5Z"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M14 3.5V8h4M9.5 12h5M9.5 15h5"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                            />
                          </svg>
                          Abrir detalle en PDF
                        </>
                      )}
                    </button>
                  </div>
                )}

                {reserva.pagos.length > 1 && (
                  <details className="mt-4  bg-slate-50">
                    <summary className="cursor-pointer list-none px-4 py-3 text-xs font-bold text-slate-600 marker:hidden">
                      Historial de comprobantes ({reserva.pagos.length})
                    </summary>
                    <div className="space-y-2 px-4 pb-4">
                      {reserva.pagos.map((pago) => (
                        <div
                          key={pago.id}
                          className="flex flex-wrap items-center justify-between gap-2  bg-white px-3 py-2 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <BadgePago estado={pago.estado} />
                            <span className="text-slate-500">
                              {formatearFechaCorta(
                                pago.createdAt.slice(0, 10),
                              )}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => verComprobante(pago.id)}
                            disabled={abriendoPagoId === pago.id}
                            className="font-bold text-brand-700 disabled:opacity-60"
                          >
                            Ver archivo
                          </button>
                        </div>
                      ))}
                    </div>
                  </details>
                )}

                {(puedeSubir(reserva) ||
                  reserva.estado === "PENDIENTE" ||
                  puedeCancelar) && (
                <div className="mt-5 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:flex-wrap sm:items-center">
                  {puedeSubir(reserva) && (
                    <button
                      type="button"
                      onClick={() => {
                        setMensaje("");
                        setReservaParaComprobante(reserva);
                      }}
                      className="btn btn-primario btn-sm w-full sm:w-auto"
                    >
                      {reserva.estado === "RECHAZADO"
                        ? "Reenviar comprobante"
                        : "Subir comprobante"}
                    </button>
                  )}

                  {reserva.estado === "PENDIENTE" && (
                    <span className=" bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700">
                      Esperando verificación
                    </span>
                  )}

                  {puedeCancelar && (
                    <button
                      type="button"
                      onClick={() => confirmarCancelacion(reserva)}
                      disabled={cancelandoId === reserva.id}
                      className="btn btn-sm w-full text-rose-600 sm:w-auto"
                    >
                      {cancelandoId === reserva.id
                        ? "Cancelando..."
                        : "Cancelar reserva"}
                    </button>
                  )}

                </div>
                )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {reservaParaComprobante && (
        <SubirComprobanteModal
          reserva={reservaParaComprobante}
          token={token}
          onCerrar={() => setReservaParaComprobante(null)}
          onSubido={(texto) => {
            setReservaParaComprobante(null);
            setMensaje(texto);
            recargar();
          }}
        />
      )}
    </div>
  );
}

function SubirComprobanteModal({
  reserva,
  token,
  onCerrar,
  onSubido,
}: {
  reserva: Reserva;
  token: string;
  onCerrar: () => void;
  onSubido: (mensaje: string) => void;
}) {
  const [archivo, setArchivo] = useState<File | null>(null);
  const [referencia, setReferencia] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  const enviar = async (
    evento: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    evento.preventDefault();
    setError("");

    if (!archivo) {
      setError("Selecciona un archivo JPG, PNG, WEBP o PDF.");
      return;
    }

    const extension = `.${archivo.name.split(".").pop()?.toLowerCase()}`;

    if (
      !TIPOS_COMPROBANTE.has(archivo.type) ||
      !EXTENSIONES_COMPROBANTE.has(extension)
    ) {
      setError("El archivo debe ser una imagen JPG, PNG, WEBP o un PDF.");
      return;
    }

    if (archivo.size > TAMANIO_MAXIMO) {
      setError("El comprobante no puede superar los 5 MB.");
      return;
    }

    setEnviando(true);

    try {
      await api.subirComprobante(
        reserva.id,
        archivo,
        referencia,
        token,
      );
      onSubido(
        `Comprobante enviado. La reserva ${reserva.codigo} quedó en revisión.`,
      );
    } catch (errorSolicitud) {
      setError(
        errorSolicitud instanceof ApiError
          ? errorSolicitud.message
          : "No se pudo subir el comprobante.",
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal
      abierto
      titulo={reserva.estado === "RECHAZADO" ? "Reenviar comprobante" : "Subir comprobante"}
      descripcion={`Reserva ${reserva.codigo} · ${formatearMoneda(reserva.total)}`}
      onCerrar={onCerrar}
    >
      <form onSubmit={enviar} className="space-y-4">
        {error && <Alerta>{error}</Alerta>}

        <div>
          <label htmlFor="comprobante" className="etiqueta">
            Archivo del comprobante
          </label>
          <input
            id="comprobante"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,application/pdf"
            onChange={(evento) =>
              setArchivo(evento.target.files?.[0] ?? null)
            }
            className="campo file:mr-3  file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-brand-700"
            required
          />
          <p className="mt-1.5 text-xs text-slate-400">
            JPG, PNG, WEBP o PDF. Tamaño máximo: 5 MB.
          </p>
        </div>

        <div>
          <label htmlFor="referencia" className="etiqueta">
            Referencia de la transacción{" "}
            <span className="font-normal text-slate-400">(opcional)</span>
          </label>
          <input
            id="referencia"
            type="text"
            maxLength={100}
            value={referencia}
            onChange={(evento) => setReferencia(evento.target.value)}
            className="campo"
            placeholder="Ej. TRX-123456"
          />
        </div>

        <div className="flex flex-col gap-2 pt-2 sm:flex-row">
          <button
            type="submit"
            disabled={enviando}
            className="btn btn-primario flex-1"
          >
            {enviando ? (
              <>
                <Spinner className="size-4" />
                Enviando...
              </>
            ) : (
              "Enviar comprobante"
            )}
          </button>
          <button
            type="button"
            onClick={onCerrar}
            disabled={enviando}
            className="btn btn-secundario"
          >
            Cancelar
          </button>
        </div>
      </form>
    </Modal>
  );
}
