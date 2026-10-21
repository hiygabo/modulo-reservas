import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Reserva } from './reserva.entity';
import { decimalTransformer } from './transformers';

@Entity({ name: 'detalles_reserva' })
export class DetalleReserva {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 50 })
  codigo: string;

  @Column({ type: 'uuid' })
  reservaId: string;

  @Column({ length: 120 })
  clienteNombre: string;

  @Column({ length: 150 })
  clienteEmail: string;

  @Column({ length: 100 })
  canchaNombre: string;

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

  @OneToOne(() => Reserva, (reserva) => reserva.detalle, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'reservaId' })
  reserva: Reserva;

  @CreateDateColumn({ type: 'timestamptz' })
  generadoEn: Date;
}
