import { Rol } from '../enums';

export interface JwtUser {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
}

export interface JwtPayload {
  sub: string;
  email: string;
  rol: Rol;
}
