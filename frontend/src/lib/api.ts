import type {
  ActualizarCanchaPayload,
  AuthResponse,
  Cancha,
  CrearCanchaPayload,
  CrearHorarioPayload,
  CrearReservaPayload,
  DetalleReserva,
  Disponibilidad,
  Horario,
  ListarReservasParams,
  LoginPayload,
  MensajeRespuesta,
  PagoEmpleado,
  RegistroPayload,
  Reserva,
  VerificarPagoPayload,
} from "./types";

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api/v1"
).replace(/\/+$/, "");

export const EVENTO_NO_AUTORIZADO = "aqua:sin-autorizacion";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface OpcionesSolicitud {
  method?: string;
  token?: string | null;
  body?: unknown;
  signal?: AbortSignal;
}

interface ErrorApi {
  message?: string | string[];
  error?: string;
}

function mensajeDeError(datos: ErrorApi | null, status: number): string {
  if (Array.isArray(datos?.message)) {
    return datos.message.join(". ");
  }

  if (typeof datos?.message === "string") {
    return datos.message;
  }

  if (typeof datos?.error === "string") {
    return datos.error;
  }

  if (status === 0) {
    return "No se pudo conectar con el servidor. Verifica que el backend esté activo.";
  }

  return `La solicitud falló (${status}). Intenta nuevamente.`;
}

async function leerError(response: Response): Promise<ApiError> {
  let datos: ErrorApi | null = null;

  try {
    datos = (await response.json()) as ErrorApi;
  } catch {
    datos = null;
  }

  return new ApiError(
    mensajeDeError(datos, response.status),
    response.status,
  );
}

function notificarNoAutorizado(token?: string | null): void {
  if (!token || typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(new Event(EVENTO_NO_AUTORIZADO));
}

async function solicitud<T>(
  ruta: string,
  opciones: OpcionesSolicitud = {},
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (opciones.token) {
    headers.Authorization = `Bearer ${opciones.token}`;
  }

  let body: BodyInit | undefined;

  if (opciones.body instanceof FormData) {
    body = opciones.body;
  } else if (opciones.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(opciones.body);
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL}${ruta}`, {
      method: opciones.method ?? (body ? "POST" : "GET"),
      headers,
      body,
      signal: opciones.signal,
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }

    throw new ApiError(
      "No se pudo conectar con el servidor. Verifica que el backend esté activo.",
      0,
    );
  }

  if (!response.ok) {
    if (response.status === 401) {
      notificarNoAutorizado(opciones.token);
    }

    throw await leerError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const tipo = response.headers.get("content-type") ?? "";

  if (!tipo.includes("application/json")) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

function construirQuery(params: ListarReservasParams): string {
  const query = new URLSearchParams();

  if (params.estado) {
    query.set("estado", params.estado);
  }

  if (params.fecha) {
    query.set("fecha", params.fecha);
  }

  if (params.canchaId) {
    query.set("canchaId", params.canchaId);
  }

  const texto = query.toString();
  return texto ? `?${texto}` : "";
}

export async function obtenerComprobanteBlob(
  pagoId: string,
  token: string,
): Promise<Blob> {
  let response: Response;

  try {
    response = await fetch(
      `${API_URL}/pagos/${encodeURIComponent(pagoId)}/comprobante`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );
  } catch {
    throw new ApiError(
      "No se pudo descargar el comprobante. Revisa la conexión.",
      0,
    );
  }

  if (!response.ok) {
    if (response.status === 401) {
      notificarNoAutorizado(token);
    }

    throw await leerError(response);
  }

  return response.blob();
}

export async function obtenerDetalleReservaPdf(
  reservaId: string,
  token: string,
): Promise<Blob> {
  let response: Response;

  try {
    response = await fetch(
      `${API_URL}/reservas/${encodeURIComponent(reservaId)}/detalle/pdf`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );
  } catch {
    throw new ApiError(
      "No se pudo generar el detalle en PDF. Revisa la conexión.",
      0,
    );
  }

  if (!response.ok) {
    if (response.status === 401) {
      notificarNoAutorizado(token);
    }

    throw await leerError(response);
  }

  return response.blob();
}

export const api = {
  login(payload: LoginPayload): Promise<AuthResponse> {
    return solicitud<AuthResponse>("/auth/login", {
      method: "POST",
      body: payload,
    });
  },

  registrar(payload: RegistroPayload): Promise<AuthResponse> {
    return solicitud<AuthResponse>("/auth/registro", {
      method: "POST",
      body: payload,
    });
  },

  listarCanchas(token: string): Promise<Cancha[]> {
    return solicitud<Cancha[]>("/canchas", { token });
  },

  obtenerCancha(id: string, token: string): Promise<Cancha> {
    return solicitud<Cancha>(`/canchas/${encodeURIComponent(id)}`, {
      token,
    });
  },

  crearCancha(
    payload: CrearCanchaPayload,
    token: string,
  ): Promise<Cancha> {
    return solicitud<Cancha>("/canchas", {
      method: "POST",
      token,
      body: payload,
    });
  },

  actualizarCancha(
    id: string,
    payload: ActualizarCanchaPayload,
    token: string,
  ): Promise<Cancha> {
    return solicitud<Cancha>(`/canchas/${encodeURIComponent(id)}`, {
      method: "PATCH",
      token,
      body: payload,
    });
  },

  crearHorario(
    canchaId: string,
    payload: CrearHorarioPayload,
    token: string,
  ): Promise<Horario> {
    return solicitud<Horario>(
      `/canchas/${encodeURIComponent(canchaId)}/horarios`,
      {
        method: "POST",
        token,
        body: payload,
      },
    );
  },

  eliminarHorario(
    canchaId: string,
    horarioId: string,
    token: string,
  ): Promise<MensajeRespuesta> {
    return solicitud<MensajeRespuesta>(
      `/canchas/${encodeURIComponent(canchaId)}/horarios/${encodeURIComponent(horarioId)}`,
      { method: "DELETE", token },
    );
  },

  disponibilidad(
    canchaId: string,
    fecha: string,
    token: string,
    signal?: AbortSignal,
  ): Promise<Disponibilidad> {
    const query = new URLSearchParams({ canchaId, fecha });
    return solicitud<Disponibilidad>(
      `/reservas/disponibilidad?${query.toString()}`,
      { token, signal },
    );
  },

  crearReserva(
    payload: CrearReservaPayload,
    token: string,
  ): Promise<Reserva> {
    return solicitud<Reserva>("/reservas", {
      method: "POST",
      token,
      body: payload,
    });
  },

  misReservas(token: string): Promise<Reserva[]> {
    return solicitud<Reserva[]>("/reservas/mis-reservas", { token });
  },

  listarReservas(
    params: ListarReservasParams,
    token: string,
  ): Promise<Reserva[]> {
    return solicitud<Reserva[]>(
      `/reservas${construirQuery(params)}`,
      { token },
    );
  },

  cancelarReserva(id: string, token: string): Promise<Reserva> {
    return solicitud<Reserva>(
      `/reservas/${encodeURIComponent(id)}/cancelar`,
      { method: "PATCH", token },
    );
  },

  obtenerDetalle(
    id: string,
    token: string,
  ): Promise<DetalleReserva> {
    return solicitud<DetalleReserva>(
      `/reservas/${encodeURIComponent(id)}/detalle`,
      { token },
    );
  },

  subirComprobante(
    reservaId: string,
    archivo: File,
    referencia: string | undefined,
    token: string,
  ): Promise<PagoEmpleado> {
    const formData = new FormData();
    formData.append("comprobante", archivo);

    if (referencia?.trim()) {
      formData.append("referencia", referencia.trim());
    }

    return solicitud<PagoEmpleado>(
      `/reservas/${encodeURIComponent(reservaId)}/comprobante`,
      {
        method: "POST",
        token,
        body: formData,
      },
    );
  },

  pagosPendientes(token: string): Promise<PagoEmpleado[]> {
    return solicitud<PagoEmpleado[]>("/pagos/pendientes", { token });
  },

  verificarPago(
    pagoId: string,
    payload: VerificarPagoPayload,
    token: string,
  ): Promise<PagoEmpleado> {
    return solicitud<PagoEmpleado>(
      `/pagos/${encodeURIComponent(pagoId)}/verificar`,
      {
        method: "PATCH",
        token,
        body: payload,
      },
    );
  },
};
