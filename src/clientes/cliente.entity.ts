import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Pedido } from '../pedidos/pedido.entity';

@Entity('cliente') // nombre de la tabla en la BD
export class Cliente {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150 })
  nombres: string;

  @Column({ length: 150 })
  apellidos: string;

  @Column({ length: 200, nullable: true })
  razonsocial?: string;

  @Column({ length: 20 })
  tipodoc: string;

  @Column({ length: 30, unique: true })
  nrodoc: string;

  @Column({ length: 200, nullable: true })
  email?: string;

  @Column({ length: 50, nullable: true })
  telefono?: string;

  @Column({ type: 'boolean', default: true })
  estado: boolean;

   @ManyToOne(() => User, (user) => user.id, { nullable: false })
   @JoinColumn({ name: 'user_id' })
   user: User;

    @OneToMany(() => Pedido, (pedido) => pedido.cliente)
  pedidos: Pedido[];

  @CreateDateColumn()
  createDate: Date;
}
