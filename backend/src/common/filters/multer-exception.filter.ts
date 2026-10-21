import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { MulterError } from 'multer';

@Catch(MulterError)
export class MulterExceptionFilter implements ExceptionFilter {
  catch(exception: MulterError, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    let statusCode: number = HttpStatus.BAD_REQUEST;
    let message = 'No fue posible procesar el archivo adjunto';

    if (exception.code === 'LIMIT_FILE_SIZE') {
      statusCode = HttpStatus.PAYLOAD_TOO_LARGE;
      message = 'El comprobante no puede superar los 5 MB';
    }

    if (exception.code === 'LIMIT_UNEXPECTED_FILE') {
      message = 'El campo del archivo debe llamarse comprobante';
    }

    response.status(statusCode).json({
      statusCode,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}
