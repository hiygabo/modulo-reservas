import { BadRequestException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import type { FileFilterCallback } from 'multer';
import { extname, join, resolve } from 'path';
import type { Request } from 'express';

const MIMES_PERMITIDOS = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const EXTENSIONES_PERMITIDAS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.pdf',
]);

export const TAMANIO_MAXIMO_COMPROBANTE = 5 * 1024 * 1024;

export function obtenerDirectorioComprobantes(): string {
  return resolve(
    process.env.UPLOAD_DIR || join(process.cwd(), 'uploads', 'comprobantes'),
  );
}

export const comprobanteStorage = diskStorage({
  destination: (_request, _file, callback) => {
    const directorio = obtenerDirectorioComprobantes();
    mkdirSync(directorio, { recursive: true });
    callback(null, directorio);
  },
  filename: (_request, file, callback) => {
    const extension = extname(file.originalname).toLowerCase();
    callback(null, `${randomUUID()}${extension}`);
  },
});

export function comprobanteFileFilter(
  _request: Request,
  file: Express.Multer.File,
  callback: FileFilterCallback,
): void {
  const extension = extname(file.originalname).toLowerCase();

  if (
    !MIMES_PERMITIDOS.has(file.mimetype) ||
    !EXTENSIONES_PERMITIDAS.has(extension)
  ) {
    callback(
      new BadRequestException(
        'El comprobante debe ser una imagen JPG, PNG, WEBP o un PDF',
      ),
    );
    return;
  }

  callback(null, true);
}
