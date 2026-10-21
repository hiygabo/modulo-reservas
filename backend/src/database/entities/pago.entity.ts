import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { EstadoPago } from '../../common/enums';
import { Reserva } from './reserva.entity';
import { decimalTransformer } from './transformers';
import { Usuario } from './usuario.entity';

@Entity({ name: 'pagos' })
@Index(['reservaId'])
@Index(['estado'])
export class Pago {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  reservaId: string;

  @Column({
    type: 'numeric',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  monto: number;

  @Column({ length: 255 })
  comprobante: string;

  @Column({ type: 'varchar', nullable: true, length: 100 })
  referencia: string | null;

  @Column({
    type: 'enum',
    enum: EstadoPago,
    enumName: 'estado_pago',
    default: EstadoPago.PENDIENTE,
  })
  estado: EstadoPago;

  @Column({ type: 'varchar', nullable: true, length: 500 })
  observacion: string | null;

  @Column({ type: 'uuid', nullable: true })
  verificadoPorId: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  verificadoEn: Date | null;

  @ManyToOne(() => Reserva, (reserva) => reserva.pagos, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'reservaId' })
  reserva: Reserva;

  @ManyToOne(() => Usuario, (usuario) => usuario.pagosVerificados, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'verificadoPorId' })
  verificadoPor: Usuario | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
