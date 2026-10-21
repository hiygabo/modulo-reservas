import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { Cancha } from './cancha.entity';

@Entity({ name: 'horarios' })
@Unique('UQ_horarios_cancha_dia_horas', [
  'canchaId',
  'diaSemana',
  'horaInicio',
  'horaFin',
])
@Index(['canchaId', 'diaSemana'])
export class Horario {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  canchaId: string;

  @Column({ type: 'smallint' })
  diaSemana: number;

  @Column({ length: 5 })
  horaInicio: string;

  @Column({ length: 5 })
  horaFin: string;

  @Column({ default: true })
  activo: boolean;

  @ManyToOne(() => Cancha, (cancha) => cancha.horarios, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'canchaId' })
  cancha: Cancha;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
