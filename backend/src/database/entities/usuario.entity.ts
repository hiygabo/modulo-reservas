import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Rol } from '../../common/enums';
import { Pago } from './pago.entity';
import { Reserva } from './reserva.entity';

@Entity({ name: 'usuarios' })
export class Usuario {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 120 })
  nombre: string;

  @Column({ unique: true, length: 150 })
  email: string;

  @Column({ select: false, length: 255 })
  password: string;

  @Column({
    type: 'enum',
    enum: Rol,
    enumName: 'rol_usuario',
    default: Rol.CLIENTE,
  })
  rol: Rol;

  @Column({ default: true })
  activo: boolean;

  @OneToMany(() => Reserva, (reserva) => reserva.cliente)
  reservas: Reserva[];

  @OneToMany(() => Pago, (pago) => pago.verificadoPor)
  pagosVerificados: Pago[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
