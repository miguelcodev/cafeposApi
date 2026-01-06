import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  JoinColumn,
} from 'typeorm';
import { Role } from '../roles/role.entity';
import { Pedido } from '../pedidos/pedido.entity';
import { Cliente } from '../clientes/cliente.entity';

@Entity('user') // ← apuntamos explícitamente a la tabla "user"
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 100, nullable: true })
  lastName: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @CreateDateColumn()
  createDate: Date;

  @Column({ type: 'boolean', default: true })
  estado: boolean;

  @ManyToOne(() => Role, (role) => role.users, { nullable: true })
  @JoinColumn({ name: 'rol_id' }) // ← usa la FK que creaste en SQL
  rol?: Role;

    @OneToMany(() => Cliente, (cliente) => cliente.user)
  clientes: Cliente[];

    @OneToMany(() => Pedido, (pedido) => pedido.user)
  pedidos: Pedido[];
}
