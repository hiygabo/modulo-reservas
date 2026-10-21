import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { Rol } from '../common/enums';
import { Usuario } from '../database/entities';
import { LoginDto } from './dto/login.dto';
import { RegistroDto } from './dto/registro.dto';

export interface UsuarioSesion {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarios: Repository<Usuario>,
    private readonly jwtService: JwtService,
  ) {}

  async registro(dto: RegistroDto) {
    const email = dto.email.trim().toLowerCase();

    const existente = await this.usuarios.existsBy({ email });

    if (existente) {
      throw new ConflictException('El correo ya esta registrado');
    }

    const password = await bcrypt.hash(dto.password, 10);

    const usuario = this.usuarios.create({
      nombre: dto.nombre.trim(),
      email,
      password,
      rol: Rol.CLIENTE,
    });

    await this.usuarios.save(usuario);

    return this.crearSesion({
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
    });
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();

    const usuario = await this.usuarios
      .createQueryBuilder('usuario')
      .addSelect('usuario.password')
      .where('usuario.email = :email', { email })
      .getOne();

    if (!usuario || !usuario.activo) {
      throw new UnauthorizedException('Credenciales invalidas');
    }

    const passwordValida = await bcrypt.compare(dto.password, usuario.password);

    if (!passwordValida) {
      throw new UnauthorizedException('Credenciales invalidas');
    }

    return this.crearSesion({
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol,
    });
  }

  private async crearSesion(usuario: UsuarioSesion) {
    const accessToken = await this.jwtService.signAsync({
      sub: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
    });

    return {
      accessToken,
      tokenType: 'Bearer',
      usuario,
    };
  }
}
