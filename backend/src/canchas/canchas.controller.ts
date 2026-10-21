import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Rol } from '../common/enums';
import { Roles } from '../common/decorators/roles.decorator';
import { CanchasService } from './canchas.service';
import { CreateCanchaDto } from './dto/create-cancha.dto';
import { CreateHorarioDto } from './dto/create-horario.dto';
import { UpdateCanchaDto } from './dto/update-cancha.dto';

@ApiTags('Canchas y horarios')
@ApiBearerAuth()
@Controller('canchas')
export class CanchasController {
  constructor(private readonly canchasService: CanchasService) {}

  @Get()
  findAll() {
    return this.canchasService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.canchasService.findOne(id);
  }

  @Roles(Rol.EMPLEADO)
  @Post()
  create(@Body() dto: CreateCanchaDto) {
    return this.canchasService.create(dto);
  }

  @Roles(Rol.EMPLEADO)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCanchaDto) {
    return this.canchasService.update(id, dto);
  }

  @Get(':id/horarios')
  obtenerHorarios(@Param('id') id: string) {
    return this.canchasService.obtenerHorarios(id);
  }

  @Roles(Rol.EMPLEADO)
  @Post(':id/horarios')
  crearHorario(@Param('id') id: string, @Body() dto: CreateHorarioDto) {
    return this.canchasService.crearHorario(id, dto);
  }

  @Roles(Rol.EMPLEADO)
  @Delete(':canchaId/horarios/:horarioId')
  eliminarHorario(
    @Param('canchaId') canchaId: string,
    @Param('horarioId') horarioId: string,
  ) {
    return this.canchasService.eliminarHorario(canchaId, horarioId);
  }
}
