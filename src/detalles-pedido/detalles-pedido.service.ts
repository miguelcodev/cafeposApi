import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DetallePedido } from './detalle-pedido.entity';
import { CreateDetallePedidoDto } from './dto/create-detalle-pedido.dto';
import { UpdateDetallePedidoDto } from './dto/update-detalle-pedido.dto';
import { Pedido } from '../pedidos/pedido.entity';
import { Product } from '../products/product.entity';

@Injectable()
export class DetallesPedidoService {
  constructor(
    @InjectRepository(DetallePedido)
    private readonly detallesRepo: Repository<DetallePedido>,
    @InjectRepository(Pedido)
    private readonly pedidosRepo: Repository<Pedido>,
    @InjectRepository(Product)
    private readonly productsRepo: Repository<Product>,
  ) {}

  async create(data: CreateDetallePedidoDto) {
    const { pedidoId, productId, cantidad, precio_unitario, subtotal } = data;

    const pedido = await this.pedidosRepo.findOne({ where: { id: pedidoId } });
    if (!pedido) {
      throw new NotFoundException(`Pedido ${pedidoId} no encontrado`);
    }

    const product = await this.productsRepo.findOne({ where: { id: productId } });
    if (!product) {
      throw new NotFoundException(`Producto ${productId} no encontrado`);
    }

    const detalle = this.detallesRepo.create({
      pedido,
      product,
      cantidad,
      precio_unitario,
      subtotal: subtotal ?? cantidad * Number(precio_unitario),
    });

    return this.detallesRepo.save(detalle);
  }

  findAll() {
    return this.detallesRepo.find({
      relations: ['pedido', 'product'],
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const detalle = await this.detallesRepo.findOne({
      where: { id },
      relations: ['pedido', 'product'],
    });

    if (!detalle) {
      throw new NotFoundException(`DetallePedido ${id} no encontrado`);
    }

    return detalle;
  }

  async update(id: number, data: UpdateDetallePedidoDto) {
    const detalle = await this.findOne(id);

    const { pedidoId, productId, ...rest } = data;

    // Actualizar campos simples
    Object.assign(detalle, rest);

    if (pedidoId !== undefined) {
      const pedido = await this.pedidosRepo.findOne({ where: { id: pedidoId } });
      if (!pedido) {
        throw new NotFoundException(`Pedido ${pedidoId} no encontrado`);
      }
      detalle.pedido = pedido;
    }

    if (productId !== undefined) {
      const product = await this.productsRepo.findOne({ where: { id: productId } });
      if (!product) {
        throw new NotFoundException(`Producto ${productId} no encontrado`);
      }
      detalle.product = product;
    }

    // Si no mandan subtotal pero sí cantidad/precio, recalculamos
    if (rest.cantidad !== undefined || rest.precio_unitario !== undefined) {
      const cantidad = rest.cantidad ?? detalle.cantidad;
      const precio = rest.precio_unitario ?? detalle.precio_unitario;
      detalle.subtotal = cantidad * Number(precio);
    }

    return this.detallesRepo.save(detalle);
  }

  async remove(id: number) {
    const detalle = await this.findOne(id);
    return this.detallesRepo.remove(detalle);
  }
}
