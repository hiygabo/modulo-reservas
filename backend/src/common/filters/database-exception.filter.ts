import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { QueryFailedError } from 'typeorm';

interface ErrorPostgres {
  code?: string;
}

@Catch(QueryFailedError)
export class DatabaseExceptionFilter implements ExceptionFilter {
  catch(exception: QueryFailedError, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const codigo = (exception.driverError as ErrorPostgres).code;

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Ocurrio un error en la base de datos';

    if (codigo === '23505') {
      statusCode = HttpStatus.CONFLICT;
      message = 'Ya existe un registro con esos datos';
    }

    if (codigo === '23503') {
      statusCode = HttpStatus.CONFLICT;
      message = 'La operacion entra en conflicto con otros registros';
    }

    if (codigo === '23502' || codigo === '22P02') {
      statusCode = HttpStatus.BAD_REQUEST;
      message = 'Los datos enviados no son validos';
    }

    response.status(statusCode).json({
      statusCode,
      message,
      timestamp: new Date().toISOString(),
    });
  }
}
