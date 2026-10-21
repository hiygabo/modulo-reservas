import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Horario } from './horario.entity';
import { Reserva } from './reserva.entity';
import { decimalTransformer } from './transformers';

@Entity({ name: 'canchas' })
export class Cancha {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 100 })
  nombre: string;

  @Column({ type: 'varchar', nullable: true, length: 500 })
  descripcion: string | null;

  @Column({
    type: 'numeric',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  precioHora: number;

  @Column({ default: true })
  activa: boolean;

  @OneToMany(() => Horario, (horario) => horario.cancha)
  horarios: Horario[];

  @OneToMany(() => Reserva, (reserva) => reserva.cancha)
  reservas: Reserva[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
