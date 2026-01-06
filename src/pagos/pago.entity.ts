import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  JoinColumn,
} from 'typeorm';
import { Pedido } from '../pedidos/pedido.entity';
import { User } from '../users/user.entity';

@Entity('pago')
export class Pago {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Pedido, { nullable: false })
  @JoinColumn({ name: 'pedido_id' })
  pedido: Pedido;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @CreateDateColumn()
  fecha: Date;

  @Column({ length: 30 })
  metodo: string;

  @Column('decimal', { precision: 10, scale: 2 })
  monto: number;

  @Column({ length: 120, nullable: true })
  referencia?: string;

  @Column({ length: 20, default: 'CONFIRMADO' })
  estado: string;
}
