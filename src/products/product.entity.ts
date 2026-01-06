import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  JoinColumn,
} from 'typeorm';
import { Category } from '../categories/category.entity';
import { DetallePedido } from '../detalles-pedido/detalle-pedido.entity';

@Entity()
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150 })
  name: string;

  @Column('decimal', { precision: 10, scale: 2 })
  price: number;

  @Column({ nullable: true })
  description?: string;

  @CreateDateColumn()
  createDate: Date;

  @Column()
  createUser: string;

  @Column('int')
  stock: number;

  @Column('int')
  stock_min: number;

  @ManyToOne(() => Category, (category) => category.products, { nullable: true })
  @JoinColumn({ name: 'categoria_id' })
  categoria?: Category;

  @OneToMany(() => DetallePedido, (detalle) => detalle.product)
  detalles: DetallePedido[];
}
