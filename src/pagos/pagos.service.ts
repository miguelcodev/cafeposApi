import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreatePagoDto } from './dto/create-pago.dto';
import { UpdatePagoDto } from './dto/update-pago.dto';
import { Pago } from './pago.entity';
import { Pedido } from '../pedidos/pedido.entity';
import { User } from '../users/user.entity';
import { Product } from '../products/product.entity';
import { DetallePedido } from '../detalles-pedido/detalle-pedido.entity';
import { AnularPagoDto } from './dto/anular-pago.dto';

@Injectable()
export class PagosService {
  constructor(private readonly dataSource: DataSource) {}

  async create(data: CreatePagoDto) {
    return this.dataSource.transaction(async (manager) => {
      const pagoRepo = manager.getRepository(Pago);
      const pedidoRepo = manager.getRepository(Pedido);
      const userRepo = manager.getRepository(User);
      const productRepo = manager.getRepository(Product);
      const detalleRepo = manager.getRepository(DetallePedido);

      const user = await userRepo.findOne({ where: { id: data.userId } });
      if (!user) throw new NotFoundException(`Usuario ${data.userId} no existe`);

      const pedido = await pedidoRepo.findOne({ where: { id: data.pedidoId } });
      if (!pedido) throw new NotFoundException(`Pedido ${data.pedidoId} no existe`);

      if (pedido.estado === 'ANULADO') {
        throw new BadRequestException('No se puede pagar un pedido ANULADO');
      }

      // Traer detalles del pedido + producto
      const detalles = await detalleRepo.find({
        where: { pedido: { id: pedido.id } as any },
        relations: ['product'],
      });

      if (!detalles.length) {
        throw new BadRequestException('El pedido no tiene detalles');
      }

      // 1) Calcular total real por detalles (más confiable)
      const totalDetalles = detalles.reduce(
        (acc, d) => acc + Number(d.subtotal),
        0,
      );

      // 2) Pagos previos confirmados
      const pagosPrevios = await pagoRepo.find({
        where: { pedido: { id: pedido.id } as any, estado: 'CONFIRMADO' } as any,
      });

      const pagadoAntes = pagosPrevios.reduce(
        (acc, p) => acc + Number(p.monto),
        0,
      );

      const pendiente = totalDetalles - pagadoAntes;

      if (pendiente <= 0) {
        throw new BadRequestException('El pedido ya está pagado');
      }

      if (Number(data.monto) > pendiente) {
        throw new BadRequestException(
          `Monto excede lo pendiente. Pendiente: ${pendiente.toFixed(2)}`,
        );
      }

      // 3) Descontar stock SOLO una vez, al primer pago confirmado
      //    (si quieres descontar SOLO cuando queda pagado 100%, dime y lo ajusto)
      if (!pedido.stock_aplicado) {
        // Validar stock antes
        for (const d of detalles) {
          const prod = await productRepo.findOne({ where: { id: d.product.id } });
          if (!prod) throw new NotFoundException(`Producto ${d.product.id} no existe`);

          if (prod.stock < d.cantidad) {
            throw new BadRequestException(
              `Stock insuficiente para ${prod.name}. Stock: ${prod.stock}`,
            );
          }
        }

        // Descontar stock
        for (const d of detalles) {
          const prod = await productRepo.findOne({ where: { id: d.product.id } });
           if (!prod) {
            throw new NotFoundException(
                `Producto ${d.product.id} no existe`,
                );
            }

          prod.stock = prod.stock - d.cantidad;
          await productRepo.save(prod);
        }

        pedido.stock_aplicado = true;
      }

      // 4) Registrar pago
      const pago = pagoRepo.create({
        pedido: { id: pedido.id } as any,
        user: { id: user.id } as any,
        metodo: data.metodo,
        monto: data.monto,
        referencia: data.referencia,
        estado: 'CONFIRMADO',
      });

      await pagoRepo.save(pago);

      // 5) Actualizar estado de pedido
      const nuevoPagado = pagadoAntes + Number(data.monto);

      if (nuevoPagado >= totalDetalles) {
        pedido.estado = 'PAGADO';
      } else {
        pedido.estado = 'PARCIAL';
      }

      pedido.total = totalDetalles; // opcional: sincronizar total
      await pedidoRepo.save(pedido);

      return {
        message: 'Pago registrado',
        pagoId: pago.id,
        pedidoId: pedido.id,
        total: totalDetalles,
        pagado: nuevoPagado,
        pendiente: totalDetalles - nuevoPagado,
        estadoPedido: pedido.estado,
        stockAplicado: pedido.stock_aplicado,
      };
    });
  }

  findAll() {
    return this.dataSource.getRepository(Pago).find({
      relations: ['pedido', 'user'],
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const pago = await this.dataSource.getRepository(Pago).findOne({
      where: { id },
      relations: ['pedido', 'user'],
    });
    if (!pago) throw new NotFoundException(`Pago ${id} no encontrado`);
    return pago;
  }

  async update(id: number, data: UpdatePagoDto) {
    const repo = this.dataSource.getRepository(Pago);
    const pago = await this.findOne(id);

    // Recomendación: si CONFIRMADO, no tocar monto/pedido. Solo referencia/estado.
    Object.assign(pago, data);
    return repo.save(pago);
  }

  async remove(id: number) {
    // Recomendación: no borrar, mejor ANULAR.
    const repo = this.dataSource.getRepository(Pago);
    const pago = await this.findOne(id);
    return repo.remove(pago);
  }


  async anular(pagoId: number, data: AnularPagoDto) {
  return this.dataSource.transaction(async (manager) => {
    const pagoRepo = manager.getRepository(Pago);
    const pedidoRepo = manager.getRepository(Pedido);
    const detalleRepo = manager.getRepository(DetallePedido);
    const productRepo = manager.getRepository(Product);

    const pago = await pagoRepo.findOne({
      where: { id: pagoId },
      relations: ['pedido'],
    });

    if (!pago) throw new NotFoundException(`Pago ${pagoId} no encontrado`);

    if (pago.estado === 'ANULADO') {
      throw new BadRequestException('El pago ya está anulado');
    }

    const pedido = await pedidoRepo.findOne({ where: { id: pago.pedido.id } });
    if (!pedido) throw new NotFoundException(`Pedido ${pago.pedido.id} no existe`);

    // 1) Anular pago
    pago.estado = 'ANULADO';
    // si agregas columnas: pago.motivo_anulacion = data.motivo; pago.fecha_anulacion = new Date()
    await pagoRepo.save(pago);

    // 2) Recalcular pagos confirmados restantes
    const pagosConfirmados = await pagoRepo.find({
      where: { pedido: { id: pedido.id } as any, estado: 'CONFIRMADO' } as any,
    });

    const totalConfirmado = pagosConfirmados.reduce(
      (acc, p) => acc + Number(p.monto),
      0,
    );

    // 3) Total real del pedido (por detalles)
    const detalles = await detalleRepo.find({
      where: { pedido: { id: pedido.id } as any },
      relations: ['product'],
    });

    const totalDetalles = detalles.reduce(
      (acc, d) => acc + Number(d.subtotal),
      0,
    );

    // 4) Actualizar estado de pedido según pagos restantes
    if (totalConfirmado <= 0) {
      pedido.estado = 'PENDIENTE';
    } else if (totalConfirmado < totalDetalles) {
      pedido.estado = 'PARCIAL';
    } else {
      pedido.estado = 'PAGADO';
    }

    pedido.total = totalDetalles;

    // 5) Revertir stock SOLO si ya se aplicó y ahora no hay pagos confirmados
    // (regla conservadora para evitar revertir stock con pedido aún parcialmente pagado)
    if (pedido.stock_aplicado && totalConfirmado <= 0) {
      // sumar cantidades por producto (por si hay repetidos)
      const qtyByProduct = new Map<number, number>();
      for (const d of detalles) {
        const pid = d.product.id;
        qtyByProduct.set(pid, (qtyByProduct.get(pid) ?? 0) + d.cantidad);
      }

      for (const [productId, qty] of qtyByProduct.entries()) {
        const prod = await productRepo.findOne({ where: { id: productId } });
        if (!prod) throw new NotFoundException(`Producto ${productId} no existe`);

        prod.stock += qty;
        await productRepo.save(prod);
      }

      pedido.stock_aplicado = false;
    }

    await pedidoRepo.save(pedido);

    return {
      message: 'Pago anulado correctamente',
      pagoId: pago.id,
      pedidoId: pedido.id,
      estadoPedido: pedido.estado,
      totalConfirmado,
      stockRevertido: !pedido.stock_aplicado, // si quedó false significa que revertimos
      motivo: data?.motivo ?? null,
    };
  });
}
}
