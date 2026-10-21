import {
  PDFDocument,
  PDFFont,
  PDFPage,
  StandardFonts,
  rgb,
} from 'pdf-lib';
import { DetalleReserva } from '../database/entities';

const ANCHO_PAGINA = 595.28;
const ALTO_PAGINA = 841.89;
const MARGEN = 48;
const ANCHO_UTIL = ANCHO_PAGINA - MARGEN * 2;
const X_VALOR = MARGEN + 150;

const VERDE = rgb(0.298, 0.678, 0.439);
const VERDE_OSCURO = rgb(0.035, 0.149, 0.078);
const VERDE_TEXTO = rgb(0.149, 0.443, 0.267);
const VERDE_CLARO = rgb(0.945, 0.98, 0.957);
const TEXTO = rgb(0.071, 0.145, 0.102);
const GRIS = rgb(0.294, 0.333, 0.31);
const LINEA = rgb(0.86, 0.9, 0.87);
const BLANCO = rgb(1, 1, 1);

const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

function formatearFecha(fecha: string): string {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  return `${dia} de ${MESES[mes - 1] ?? ''} de ${anio}`;
}

function formatearMonto(valor: number | string): string {
  const entero = Number(valor).toFixed(0);
  return `Bs. ${entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

function formatearDuracion(minutos: number): string {
  const horas = Number((minutos / 60).toFixed(2));
  return `${horas} ${horas === 1 ? 'hora' : 'horas'}`;
}

function formatearGeneracion(fecha: Date): string {
  const dia = String(fecha.getDate()).padStart(2, '0');
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const anio = fecha.getFullYear();
  const hora = String(fecha.getHours()).padStart(2, '0');
  const minuto = String(fecha.getMinutes()).padStart(2, '0');
  return `${dia}/${mes}/${anio} ${hora}:${minuto}`;
}

function truncarTexto(
  texto: string,
  fuente: PDFFont,
  tamanio: number,
  anchoMaximo: number,
): string {
  if (fuente.widthOfTextAtSize(texto, tamanio) <= anchoMaximo) {
    return texto;
  }

  let recortado = texto;

  while (
    recortado.length > 1 &&
    fuente.widthOfTextAtSize(`${recortado}...`, tamanio) > anchoMaximo
  ) {
    recortado = recortado.slice(0, -1);
  }

  return `${recortado}...`;
}

function dibujarDerecha(
  page: PDFPage,
  texto: string,
  xDerecha: number,
  y: number,
  tamanio: number,
  fuente: PDFFont,
  color = TEXTO,
): void {
  const ancho = fuente.widthOfTextAtSize(texto, tamanio);
  page.drawText(texto, {
    x: xDerecha - ancho,
    y,
    size: tamanio,
    font: fuente,
    color,
  });
}

function dibujarSeccion(
  page: PDFPage,
  y: number,
  titulo: string,
  fuente: PDFFont,
): number {
  page.drawText(titulo, {
    x: MARGEN,
    y,
    size: 9,
    font: fuente,
    color: VERDE_TEXTO,
  });

  return y - 24;
}

function dibujarFila(
  page: PDFPage,
  y: number,
  etiqueta: string,
  valor: string,
  fuenteNormal: PDFFont,
  fuenteNegrita: PDFFont,
): number {
  const valorAjustado = truncarTexto(
    valor,
    fuenteNormal,
    10.5,
    ANCHO_PAGINA - MARGEN - X_VALOR,
  );

  page.drawText(etiqueta, {
    x: MARGEN,
    y,
    size: 9,
    font: fuenteNegrita,
    color: GRIS,
  });

  page.drawText(valorAjustado, {
    x: X_VALOR,
    y,
    size: 10.5,
    font: fuenteNormal,
    color: TEXTO,
  });

  page.drawLine({
    start: { x: MARGEN, y: y - 10 },
    end: { x: ANCHO_PAGINA - MARGEN, y: y - 10 },
    thickness: 0.6,
    color: LINEA,
  });

  return y - 29;
}

export async function generarPdfDetalle(
  detalle: DetalleReserva,
): Promise<Buffer> {
  const pdf = await PDFDocument.create();

  pdf.setTitle(`Detalle de reserva ${detalle.codigo}`);
  pdf.setAuthor('Modulo de Reservas de Canchas');
  pdf.setSubject('Detalle de reserva con pago aprobado');
  pdf.setCreator('Sistema de reservas para canchas deportivas');

  const page = pdf.addPage([ANCHO_PAGINA, ALTO_PAGINA]);
  const fuenteNormal = await pdf.embedFont(StandardFonts.Helvetica);
  const fuenteNegrita = await pdf.embedFont(StandardFonts.HelveticaBold);

  // Encabezado
  page.drawRectangle({
    x: 0,
    y: ALTO_PAGINA - 132,
    width: ANCHO_PAGINA,
    height: 132,
    color: VERDE_OSCURO,
  });
  page.drawRectangle({
    x: 0,
    y: ALTO_PAGINA - 132,
    width: 8,
    height: 132,
    color: VERDE,
  });

  page.drawText('MODULO DE RESERVAS DE CANCHAS', {
    x: MARGEN,
    y: ALTO_PAGINA - 60,
    size: 18,
    font: fuenteNegrita,
    color: BLANCO,
  });
  page.drawText('DETALLE DE RESERVA APROBADA', {
    x: MARGEN,
    y: ALTO_PAGINA - 82,
    size: 8.5,
    font: fuenteNormal,
    color: rgb(0.78, 0.91, 0.82),
  });

  dibujarDerecha(
    page,
    'CÓDIGO DEL DETALLE',
    ANCHO_PAGINA - MARGEN,
    ALTO_PAGINA - 54,
    7.5,
    fuenteNormal,
    rgb(0.78, 0.91, 0.82),
  );
  dibujarDerecha(
    page,
    detalle.codigo,
    ANCHO_PAGINA - MARGEN,
    ALTO_PAGINA - 72,
    10.5,
    fuenteNegrita,
    BLANCO,
  );

  let y = ALTO_PAGINA - 172;

  // Estado del pago
  page.drawRectangle({
    x: MARGEN,
    y: y - 26,
    width: 132,
    height: 26,
    color: VERDE_CLARO,
  });
  page.drawText('PAGO APROBADO', {
    x: MARGEN + 12,
    y: y - 17,
    size: 8,
    font: fuenteNegrita,
    color: VERDE_OSCURO,
  });

  y -= 54;

  // Datos del cliente
  y = dibujarSeccion(page, y, 'INFORMACIÓN DEL CLIENTE', fuenteNegrita);
  y = dibujarFila(
    page,
    y,
    'Cliente',
    detalle.clienteNombre,
    fuenteNormal,
    fuenteNegrita,
  );
  y = dibujarFila(
    page,
    y,
    'Correo',
    detalle.clienteEmail,
    fuenteNormal,
    fuenteNegrita,
  );

  y -= 14;

  // Datos de la reserva
  y = dibujarSeccion(page, y, 'DETALLE DE LA RESERVA', fuenteNegrita);
  y = dibujarFila(
    page,
    y,
    'Cancha',
    detalle.canchaNombre,
    fuenteNormal,
    fuenteNegrita,
  );
  y = dibujarFila(
    page,
    y,
    'Fecha',
    formatearFecha(detalle.fecha),
    fuenteNormal,
    fuenteNegrita,
  );
  y = dibujarFila(
    page,
    y,
    'Horario',
    `${detalle.horaInicio} - ${detalle.horaFin}`,
    fuenteNormal,
    fuenteNegrita,
  );
  y = dibujarFila(
    page,
    y,
    'Duración',
    formatearDuracion(detalle.duracionMinutos),
    fuenteNormal,
    fuenteNegrita,
  );
  y = dibujarFila(
    page,
    y,
    'Precio por hora',
    formatearMonto(detalle.precioHora),
    fuenteNormal,
    fuenteNegrita,
  );

  // Total
  const cajaTotalY = y - 54;
  page.drawRectangle({
    x: MARGEN,
    y: cajaTotalY,
    width: ANCHO_UTIL,
    height: 64,
    color: VERDE_CLARO,
  });
  page.drawText('TOTAL DE LA RESERVA', {
    x: MARGEN + 18,
    y: cajaTotalY + 39,
    size: 9,
    font: fuenteNegrita,
    color: VERDE_TEXTO,
  });
  page.drawText('Pago verificado por el equipo', {
    x: MARGEN + 18,
    y: cajaTotalY + 18,
    size: 8,
    font: fuenteNormal,
    color: GRIS,
  });
  dibujarDerecha(
    page,
    formatearMonto(detalle.total),
    ANCHO_PAGINA - MARGEN - 18,
    cajaTotalY + 32,
    20,
    fuenteNegrita,
    VERDE_OSCURO,
  );

  // Pie de pagina
  const pieY = 98;
  page.drawLine({
    start: { x: MARGEN, y: pieY + 26 },
    end: { x: ANCHO_PAGINA - MARGEN, y: pieY + 26 },
    thickness: 0.7,
    color: LINEA,
  });
  page.drawText('Presenta este documento al llegar a la cancha.', {
    x: MARGEN,
    y: pieY + 8,
    size: 8,
    font: fuenteNormal,
    color: GRIS,
  });
  page.drawText('Sistema de reservas para canchas deportivas', {
    x: MARGEN,
    y: pieY - 8,
    size: 8,
    font: fuenteNormal,
    color: GRIS,
  });
  dibujarDerecha(
    page,
    `Detalle generado el ${formatearGeneracion(detalle.generadoEn)}`,
    ANCHO_PAGINA - MARGEN,
    pieY - 8,
    8,
    fuenteNormal,
    GRIS,
  );

  const bytes = await pdf.save();
  return Buffer.from(bytes);
}

export function nombreArchivoDetalle(detalle: DetalleReserva): string {
  const codigo = detalle.codigo.replace(/[^a-zA-Z0-9-]/g, '');
  return `detalle-reserva-${codigo}.pdf`;
}
