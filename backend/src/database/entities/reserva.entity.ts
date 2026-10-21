import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { EstadoReserva } from '../../common/enums';
import { Cancha } from './cancha.entity';
import { DetalleReserva } from './detalle-reserva.entity';
import { Pago } from './pago.entity';
import { decimalTransformer } from './transformers';
import { Usuario } from './usuario.entity';

@Entity({ name: 'reservas' })
@Index(['clienteId', 'estado'])
@Index(['canchaId', 'fecha'])
@Index(['estado'])
export class Reserva {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 50 })
  codigo: string;

  @Column({ type: 'uuid' })
  clienteId: string;

  @Column({ type: 'uuid' })
  canchaId: string;

  @Column({ type: 'date' })
  fecha: string;

  @Column({ length: 5 })
  horaInicio: string;

  @Column({ length: 5 })
  horaFin: string;

  @Column({ type: 'int' })
  duracionMinutos: number;

  @Column({
    type: 'numeric',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  precioHora: number;

  @Column({
    type: 'numeric',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  total: number;

  @Column({
    type: 'enum',
    enum: EstadoReserva,
    enumName: 'estado_reserva',
    default: EstadoReserva.PENDIENTE_PAGO,
  })
  estado: EstadoReserva;

  @ManyToOne(() => Usuario, (usuario) => usuario.reservas, {
    onDelete: 'RESTRICT',
    nullable: false,
  })
  @JoinColumn({ name: 'clienteId' })
  cliente: Usuario;

  @ManyToOne(() => Cancha, (cancha) => cancha.reservas, {
    onDelete: 'RESTRICT',
    nullable: false,
  })
  @JoinColumn({ name: 'canchaId' })
  cancha: Cancha;

  @OneToMany(() => Pago, (pago) => pago.reserva)
  pagos: Pago[];

  @OneToOne(() => DetalleReserva, (detalle) => detalle.reserva)
  detalle: DetalleReserva | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
