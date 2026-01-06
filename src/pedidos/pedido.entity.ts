import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  JoinColumn,
} from 'typeorm';
import { Cliente } from '../clientes/cliente.entity';
import { User } from '../users/user.entity';
import { DetallePedido } from '../detalles-pedido/detalle-pedido.entity';

@Entity('pedido')
export class Pedido {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn()
  fecha: Date;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  total: number;

  @Column({ length: 20, default: 'PENDIENTE' })
  estado: string;

  @ManyToOne(() => User, (user) => user.pedidos, { nullable: false })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Cliente, (cliente) => cliente.pedidos, { nullable: false })
  @JoinColumn({ name: 'cliente_id' })
  cliente: Cliente;

  @Column({ nullable: true, type: 'text' })
  observacion?: string;
  
  @Column({ type: 'boolean', default: false })
stock_aplicado: boolean;

  @OneToMany(() => DetallePedido, (detalle) => detalle.pedido)
  detalles: DetallePedido[];
}
