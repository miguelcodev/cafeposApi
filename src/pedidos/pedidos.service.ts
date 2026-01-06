import { DataSource } from 'typeorm';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pedido } from './pedido.entity';
import { DetallePedido } from '../detalles-pedido/detalle-pedido.entity';
import { Product } from '../products/product.entity';
import { Cliente } from '../clientes/cliente.entity';
import { CreatePedidoDto } from './dto/create-pedido.dto';
import { UpdatePedidoDto } from './dto/update-pedido.dto';

import { User } from '../users/user.entity';
import { CreatePedidoCompleteDto } from './dto/create-pedido-complete.dto';

@Injectable()
export class PedidosService {
  constructor(
    @InjectRepository(Pedido)
    private readonly pedidosRepo: Repository<Pedido>,
    @InjectRepository(Cliente)
    private readonly clientesRepo: Repository<Cliente>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    
    private readonly dataSource: DataSource
  ) {}

   async createComplete(data: CreatePedidoCompleteDto) {
    return this.dataSource.transaction(async (manager) => {
      const userRepo = manager.getRepository(User);
      const clienteRepo = manager.getRepository(Cliente);
      const pedidoRepo = manager.getRepository(Pedido);
      const detalleRepo = manager.getRepository(DetallePedido);
      const productRepo = manager.getRepository(Product);

      const user = await userRepo.findOne({ where: { id: data.userId } });
      if (!user) throw new NotFoundException('Usuario no existe');

      const cliente = await clienteRepo.findOne({ where: { id: data.clienteId } });
      if (!cliente) throw new NotFoundException('Cliente no existe');

      // 1️⃣ Crear pedido (sin total aún)
      const pedido = pedidoRepo.create({
        user,
        cliente,
        estado: 'PENDIENTE',
        observacion: data.observacion,
        total: 0,
      });

      await pedidoRepo.save(pedido);

      let total = 0;

      // 2️⃣ Crear detalles
      for (const item of data.detalles) {
        const product = await productRepo.findOne({ where: { id: item.productId } });
        if (!product) {
          throw new NotFoundException(`Producto ${item.productId} no existe`);
        }

        if (product.stock < item.cantidad) {
          throw new BadRequestException(
            `Stock insuficiente para producto ${product.name}`,
          );
        }

        const subtotal = item.cantidad * Number(item.precio_unitario);
        total += subtotal;

        const detalle = detalleRepo.create({
          pedido,
          product,
          cantidad: item.cantidad,
          precio_unitario: item.precio_unitario,
          subtotal,
        });

        await detalleRepo.save(detalle);

        // 3️⃣ Actualizar stock
        product.stock -= item.cantidad;
        await productRepo.save(product);
      }

      // 4️⃣ Actualizar total del pedido
      pedido.total = total;
      await pedidoRepo.save(pedido);

      return {
        message: 'Pedido creado correctamente',
        pedidoId: pedido.id,
        total,
      };
    });
  }

  async create(data: CreatePedidoDto) {
    const { userId, clienteId, ...rest } = data;

    const user = await this.usersRepo.findOne({ where: { id: userId } });
    const cliente = await this.clientesRepo.findOne({ where: { id: clienteId } });

    if (!user) throw new NotFoundException(`User ${userId} not found`);
    if (!cliente) throw new NotFoundException(`Cliente ${clienteId} not found`);

    const pedido = this.pedidosRepo.create({
      ...rest,
      user,
      cliente,
    });

    return this.pedidosRepo.save(pedido);
  }

  findAll() {
    return this.pedidosRepo.find({
      relations: ['user', 'cliente'],
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const pedido = await this.pedidosRepo.findOne({
      where: { id },
      relations: ['user', 'cliente'],
    });

    if (!pedido) {
      throw new NotFoundException(`Pedido ${id} no encontrado`);
    }

    return pedido;
  }

  async update(id: number, data: UpdatePedidoDto) {
    const pedido = await this.findOne(id);

    const { userId, clienteId, ...rest } = data;

    Object.assign(pedido, rest);

    if (userId !== undefined) {
      const user = await this.usersRepo.findOne({ where: { id: userId } });

      if (!user) {
      throw new NotFoundException(`Usuario con id ${userId} no existe`);
    }

    pedido.user = user;

     // pedido.user = user;
    }

    if (clienteId !== undefined) {
      const cliente = await this.clientesRepo.findOne({ where: { id: clienteId } });
       if (!cliente) {
      throw new NotFoundException(`Cliente con id ${clienteId} no existe`);
    }
      pedido.cliente = cliente;
    }

    return this.pedidosRepo.save(pedido);
  }

  async remove(id: number) {
    const pedido = await this.findOne(id);
    return this.pedidosRepo.remove(pedido);
  }
}
