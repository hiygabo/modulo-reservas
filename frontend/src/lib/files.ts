import {
  obtenerComprobanteBlob,
  obtenerDetalleReservaPdf,
} from "./api";

export async function abrirComprobante(
  pagoId: string,
  token: string,
): Promise<void> {
  const ventana = window.open("", "_blank");

  try {
    const blob = await obtenerComprobanteBlob(pagoId, token);
    const url = URL.createObjectURL(blob);

    if (ventana) {
      ventana.opener = null;
      ventana.location.href = url;
    } else {
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.target = "_blank";
      enlace.rel = "noopener noreferrer";
      enlace.click();
    }

    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (error) {
    ventana?.close();
    throw error;
  }
}

export async function abrirDetalleReservaPdf(
  reservaId: string,
  token: string,
): Promise<void> {
  const ventana = window.open("", "_blank");

  try {
    const blob = await obtenerDetalleReservaPdf(reservaId, token);
    const url = URL.createObjectURL(blob);

    if (ventana) {
      ventana.opener = null;
      ventana.location.href = url;
    } else {
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.target = "_blank";
      enlace.rel = "noopener noreferrer";
      enlace.click();
    }

    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (error) {
    ventana?.close();
    throw error;
  }
}
