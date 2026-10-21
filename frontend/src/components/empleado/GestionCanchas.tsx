"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Alerta,
  Cargando,
  EstadoVacio,
  Modal,
  Spinner,
} from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import {
  etiquetaDia,
  formatearMoneda,
  parseHora,
  resumenHorarios,
} from "@/lib/format";
import { useSession } from "@/lib/session";
import type {
  Cancha,
  CrearCanchaPayload,
  Horario,
} from "@/lib/types";

export function GestionCanchas() {
  const { sesion } = useSession();
  const token = sesion?.accessToken ?? "";

  const [canchas, setCanchas] = useState<Cancha[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [version, setVersion] = useState(0);
  const [formulario, setFormulario] = useState<{
    abierto: boolean;
    cancha: Cancha | null;
  }>({ abierto: false, cancha: null });
  const [canchaHorarios, setCanchaHorarios] = useState<Cancha | null>(
    null,
  );

  useEffect(() => {
    if (!token) {
      return;
    }

    let activo = true;

    api
      .listarCanchas(token)
      .then((respuesta) => {
        if (activo) {
          setCanchas(respuesta);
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

  const resumen = useMemo(() => {
    const activas = canchas.filter((cancha) => cancha.activa).length;
    const horarios = canchas.reduce(
      (total, cancha) => total + cancha.horarios.length,
      0,
    );

    return { activas, horarios };
  }, [canchas]);

  const recargar = (): void => {
    setVersion((valor) => valor + 1);
  };

  const actualizarHorarios = (
    canchaId: string,
    horarios: Horario[],
  ): void => {
    setCanchas((actuales) =>
      actuales.map((cancha) =>
        cancha.id === canchaId ? { ...cancha, horarios } : cancha,
      ),
    );
    setCanchaHorarios((actual) =>
      actual
        ? {
            ...actual,
            horarios:
              actual.id === canchaId ? horarios : actual.horarios,
          }
        : null,
    );
  };

  return (
    <div className="contenedor py-10 sm:py-14">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="etiqueta-seccion">Configuración</p>
          <h1 className="titulo-pagina mt-2">Gestionar canchas</h1>
          <p className="subtitulo-pagina">
            Crea canchas, actualiza precios y define los horarios de
            atención.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setFormulario({ abierto: true, cancha: null })
          }
          className="btn btn-primario shrink-0"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="size-4"
            aria-hidden="true"
          >
            <path
              d="M12 5v14M5 12h14"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          Nueva cancha
        </button>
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

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="tarjeta p-4">
          <p className="text-xs font-semibold text-slate-500">
            Canchas registradas
          </p>
          <p className="mt-1 text-2xl font-black text-slate-900">
            {canchas.length}
          </p>
        </div>
        <div className="tarjeta p-4">
          <p className="text-xs font-semibold text-slate-500">
            Canchas activas
          </p>
          <p className="mt-1 text-2xl font-black text-emerald-600">
            {resumen.activas}
          </p>
        </div>
        <div className="tarjeta p-4">
          <p className="text-xs font-semibold text-slate-500">
            Horarios configurados
          </p>
          <p className="mt-1 text-2xl font-black text-brand-700">
            {resumen.horarios}
          </p>
        </div>
      </div>

      {cargando ? (
        <Cargando texto="Cargando canchas..." />
      ) : canchas.length === 0 ? (
        <div className="mt-7">
          <EstadoVacio
            titulo="Aún no hay canchas registradas"
            descripcion="Crea la primera cancha y añade sus horarios para que los clientes puedan reservar."
            accion={
              <button
                type="button"
                onClick={() =>
                  setFormulario({ abierto: true, cancha: null })
                }
                className="btn btn-primario"
              >
                Crear primera cancha
              </button>
            }
          />
        </div>
      ) : (
        <div className="mt-7 grid gap-5 lg:grid-cols-2">
          {canchas.map((cancha) => (
            <article key={cancha.id} className="tarjeta p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`badge ${
                        cancha.activa
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {cancha.activa ? "Activa" : "Inactiva"}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {cancha.horarios.length} horario(s)
                    </span>
                  </div>
                  <h2 className="mt-3 text-lg font-bold text-slate-950">
                    {cancha.nombre}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-500">
                    {cancha.descripcion || "Sin descripción."}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Precio por hora
                  </p>
                  <p className="mt-0.5 text-lg text-brand-700">
                    {formatearMoneda(cancha.precioHora)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2  bg-brand-50/60 p-3.5 text-sm text-slate-600">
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

              <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() =>
                    setFormulario({ abierto: true, cancha })
                  }
                  className="btn btn-secundario btn-sm"
                >
                  Editar cancha
                </button>
                <button
                  type="button"
                  onClick={() => setCanchaHorarios(cancha)}
                  className="btn btn-suave btn-sm"
                >
                  Gestionar horarios
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {formulario.abierto && (
        <CanchaFormModal
          key={formulario.cancha?.id ?? "nueva"}
          cancha={formulario.cancha}
          token={token}
          onCerrar={() =>
            setFormulario({ abierto: false, cancha: null })
          }
          onGuardado={(texto) => {
            setFormulario({ abierto: false, cancha: null });
            setMensaje(texto);
            recargar();
          }}
        />
      )}

      {canchaHorarios && (
        <HorariosModal
          cancha={canchaHorarios}
          token={token}
          onCerrar={() => setCanchaHorarios(null)}
          onHorariosActualizados={actualizarHorarios}
          onMensaje={setMensaje}
        />
      )}
    </div>
  );
}

function CanchaFormModal({
  cancha,
  token,
  onCerrar,
  onGuardado,
}: {
  cancha: Cancha | null;
  token: string;
  onCerrar: () => void;
  onGuardado: (mensaje: string) => void;
}) {
  const [nombre, setNombre] = useState(cancha?.nombre ?? "");
  const [descripcion, setDescripcion] = useState(
    cancha?.descripcion ?? "",
  );
  const [precio, setPrecio] = useState(
    cancha ? String(cancha.precioHora) : "",
  );
  const [activa, setActiva] = useState(cancha?.activa ?? true);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  const guardar = async (
    evento: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    evento.preventDefault();
    setError("");

    const precioNumero = Number(precio);

    if (!nombre.trim()) {
      setError("El nombre de la cancha es obligatorio.");
      return;
    }

    if (!Number.isFinite(precioNumero) || precioNumero <= 0) {
      setError("Ingresa un precio por hora mayor que cero.");
      return;
    }

    const payload: CrearCanchaPayload = {
      nombre: nombre.trim(),
      descripcion:
        descripcion.trim() || (cancha ? "" : undefined),
      precioHora: precioNumero,
      activa,
    };

    setGuardando(true);

    try {
      if (cancha) {
        await api.actualizarCancha(cancha.id, payload, token);
        onGuardado(`La cancha ${payload.nombre} fue actualizada.`);
      } else {
        await api.crearCancha(payload, token);
        onGuardado(`La cancha ${payload.nombre} fue creada.`);
      }
    } catch (errorSolicitud) {
      setError(
        errorSolicitud instanceof ApiError
          ? errorSolicitud.message
          : "No se pudo guardar la cancha.",
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      abierto
      titulo={cancha ? "Editar cancha" : "Nueva cancha"}
      descripcion="Estos datos serán visibles para los clientes."
      onCerrar={onCerrar}
    >
      <form onSubmit={guardar} className="space-y-4">
        {error && <Alerta>{error}</Alerta>}

        <div>
          <label htmlFor="cancha-nombre" className="etiqueta">
            Nombre
          </label>
          <input
            id="cancha-nombre"
            type="text"
            required
            maxLength={100}
            value={nombre}
            onChange={(evento) => setNombre(evento.target.value)}
            className="campo"
            placeholder="Ej. Cancha El Golazo"
          />
        </div>

        <div>
          <label htmlFor="cancha-descripcion" className="etiqueta">
            Descripción{" "}
            <span className="font-normal text-slate-400">(opcional)</span>
          </label>
          <textarea
            id="cancha-descripcion"
            rows={3}
            maxLength={500}
            value={descripcion}
            onChange={(evento) => setDescripcion(evento.target.value)}
            className="campo resize-none"
            placeholder="Tipo de superficie, capacidad, características..."
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cancha-precio" className="etiqueta">
              Precio por hora
            </label>
            <input
              id="cancha-precio"
              type="number"
              required
              min="0.01"
              step="0.01"
              value={precio}
              onChange={(evento) => setPrecio(evento.target.value)}
              className="campo"
              placeholder="80000"
            />
          </div>
          <label className="mt-7 flex cursor-pointer items-center gap-2.5  border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={activa}
              onChange={(evento) => setActiva(evento.target.checked)}
              className="size-4  border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            Cancha activa
          </label>
        </div>

        <div className="flex flex-col gap-2 pt-2 sm:flex-row">
          <button
            type="submit"
            disabled={guardando}
            className="btn btn-primario flex-1"
          >
            {guardando ? (
              <>
                <Spinner className="size-4" />
                Guardando...
              </>
            ) : cancha ? (
              "Guardar cambios"
            ) : (
              "Crear cancha"
            )}
          </button>
          <button
            type="button"
            onClick={onCerrar}
            disabled={guardando}
            className="btn btn-secundario"
          >
            Cancelar
          </button>
        </div>
      </form>
    </Modal>
  );
}

function HorariosModal({
  cancha,
  token,
  onCerrar,
  onHorariosActualizados,
  onMensaje,
}: {
  cancha: Cancha;
  token: string;
  onCerrar: () => void;
  onHorariosActualizados: (
    canchaId: string,
    horarios: Horario[],
  ) => void;
  onMensaje: (mensaje: string) => void;
}) {
  const [horarios, setHorarios] = useState<Horario[]>(
    [...cancha.horarios].sort(
      (a, b) =>
        a.diaSemana - b.diaSemana ||
        a.horaInicio.localeCompare(b.horaInicio),
    ),
  );
  const [diaSemana, setDiaSemana] = useState(1);
  const [horaInicio, setHoraInicio] = useState("08:00");
  const [horaFin, setHoraFin] = useState("22:00");
  const [error, setError] = useState("");
  const [agregando, setAgregando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState<string | null>(
    null,
  );

  const ordenar = (lista: Horario[]): Horario[] =>
    [...lista].sort(
      (a, b) =>
        a.diaSemana - b.diaSemana ||
        a.horaInicio.localeCompare(b.horaInicio),
    );

  const agregar = async (
    evento: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    evento.preventDefault();
    setError("");

    if (parseHora(horaInicio) >= parseHora(horaFin)) {
      setError("La hora de inicio debe ser menor que la hora de fin.");
      return;
    }

    setAgregando(true);

    try {
      const nuevo = await api.crearHorario(
        cancha.id,
        { diaSemana, horaInicio, horaFin },
        token,
      );
      const actualizados = ordenar([...horarios, nuevo]);
      setHorarios(actualizados);
      onHorariosActualizados(cancha.id, actualizados);
      onMensaje("Horario agregado correctamente.");
    } catch (errorSolicitud) {
      setError(
        errorSolicitud instanceof ApiError
          ? errorSolicitud.message
          : "No se pudo agregar el horario.",
      );
    } finally {
      setAgregando(false);
    }
  };

  const eliminar = async (horario: Horario): Promise<void> => {
    const confirmado = window.confirm(
      `¿Eliminar el horario del ${etiquetaDia(horario.diaSemana).toLowerCase()} de ${horario.horaInicio} a ${horario.horaFin}?`,
    );

    if (!confirmado) {
      return;
    }

    setEliminandoId(horario.id);
    setError("");

    try {
      await api.eliminarHorario(cancha.id, horario.id, token);
      const actualizados = horarios.filter(
        (item) => item.id !== horario.id,
      );
      setHorarios(actualizados);
      onHorariosActualizados(cancha.id, actualizados);
      onMensaje("Horario eliminado correctamente.");
    } catch (errorSolicitud) {
      setError(
        errorSolicitud instanceof ApiError
          ? errorSolicitud.message
          : "No se pudo eliminar el horario.",
      );
    } finally {
      setEliminandoId(null);
    }
  };

  return (
    <Modal
      abierto
      titulo={`Horarios de ${cancha.nombre}`}
      descripcion="Define los días y bloques horarios en los que se puede reservar."
      onCerrar={onCerrar}
      ancho="max-w-2xl"
    >
      <form
        onSubmit={agregar}
        className=" border border-brand-100 bg-brand-50/40 p-4"
      >
        <div className="grid gap-3 sm:grid-cols-[1.2fr_0.8fr_0.8fr_auto]">
          <div>
            <label htmlFor="horario-dia" className="etiqueta">
              Día
            </label>
            <select
              id="horario-dia"
              value={diaSemana}
              onChange={(evento) =>
                setDiaSemana(Number(evento.target.value))
              }
              className="campo"
            >
              {[1, 2, 3, 4, 5, 6, 7].map((dia) => (
                <option key={dia} value={dia}>
                  {etiquetaDia(dia)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="horario-inicio" className="etiqueta">
              Inicio
            </label>
            <input
              id="horario-inicio"
              type="time"
              value={horaInicio}
              onChange={(evento) => setHoraInicio(evento.target.value)}
              className="campo"
              required
            />
          </div>
          <div>
            <label htmlFor="horario-fin" className="etiqueta">
              Fin
            </label>
            <input
              id="horario-fin"
              type="time"
              value={horaFin}
              onChange={(evento) => setHoraFin(evento.target.value)}
              className="campo"
              required
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={agregando}
              className="btn btn-primario w-full"
            >
              {agregando ? (
                <Spinner className="size-4" />
              ) : (
                "Agregar"
              )}
            </button>
          </div>
        </div>
        {error && (
          <div className="mt-3">
            <Alerta>{error}</Alerta>
          </div>
        )}
      </form>

      <div className="mt-5 max-h-[45vh] space-y-2 overflow-y-auto pr-1">
        {horarios.length === 0 ? (
          <p className=" border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500">
            Esta cancha aún no tiene horarios. Agrega el primero arriba.
          </p>
        ) : (
          horarios.map((horario) => (
            <div
              key={horario.id}
              className="flex items-center justify-between gap-3  border border-slate-100 px-3.5 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center  bg-brand-50 text-brand-700">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="size-4"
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
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {etiquetaDia(horario.diaSemana)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {horario.horaInicio} - {horario.horaFin}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`badge ${
                    horario.activo
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {horario.activo ? "Activo" : "Inactivo"}
                </span>
                <button
                  type="button"
                  onClick={() => eliminar(horario)}
                  disabled={eliminandoId === horario.id}
                  className="btn btn-sm text-rose-600"
                  aria-label={`Eliminar horario de ${etiquetaDia(horario.diaSemana)}`}
                >
                  {eliminandoId === horario.id ? (
                    <Spinner className="size-3.5" />
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="size-4"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4 text-right">
        <button
          type="button"
          onClick={onCerrar}
          className="btn btn-secundario"
        >
          Cerrar
        </button>
      </div>
    </Modal>
  );
}
