import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiTags,
} from '@nestjs/swagger';
import { Rol } from '../common/enums';
import type { Response } from 'express';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtUser } from '../common/interfaces/jwt-user.interface';
import {
  comprobanteFileFilter,
  comprobanteStorage,
  TAMANIO_MAXIMO_COMPROBANTE,
} from '../common/multer.config';
import { SubirComprobanteDto } from './dto/subir-comprobante.dto';
import { VerificarPagoDto } from './dto/verificar-pago.dto';
import { PagosService } from './pagos.service';

@ApiTags('Pagos y verificacion')
@ApiBearerAuth()
@Controller()
export class PagosController {
  constructor(private readonly pagosService: PagosService) {}

  @Roles(Rol.CLIENTE)
  @Post('reservas/:id/comprobante')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['comprobante'],
      properties: {
        comprobante: {
          type: 'string',
          format: 'binary',
        },
        referencia: {
          type: 'string',
          example: 'TRX-123456',
        },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('comprobante', {
      storage: comprobanteStorage,
      fileFilter: comprobanteFileFilter,
      limits: {
        fileSize: TAMANIO_MAXIMO_COMPROBANTE,
      },
    }),
  )
  subirComprobante(
    @Param('id') id: string,
    @CurrentUser() usuario: JwtUser,
    @UploadedFile() archivo: Express.Multer.File,
    @Body() dto: SubirComprobanteDto,
  ) {
    return this.pagosService.subirComprobante(id, usuario, archivo, dto);
  }

  @Roles(Rol.EMPLEADO)
  @Get('pagos/pendientes')
  listarPendientes() {
    return this.pagosService.listarPendientes();
  }

  @Roles(Rol.EMPLEADO)
  @Patch('pagos/:id/verificar')
  verificar(
    @Param('id') id: string,
    @CurrentUser() usuario: JwtUser,
    @Body() dto: VerificarPagoDto,
  ) {
    return this.pagosService.verificarPago(id, usuario.id, dto);
  }

  @Get('pagos/:id/comprobante')
  async obtenerComprobante(
    @Param('id') id: string,
    @CurrentUser() usuario: JwtUser,
    @Res() response: Response,
  ) {
    const archivo = await this.pagosService.obtenerComprobante(id, usuario);
    response.sendFile(archivo.ruta);
  }
}
