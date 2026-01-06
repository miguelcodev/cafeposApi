import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DetallePedido } from './detalle-pedido.entity';
import { DetallesPedidoService } from './detalles-pedido.service';
import { DetallesPedidoController } from './detalles-pedido.controller';
import { Pedido } from '../pedidos/pedido.entity';
import { Product } from '../products/product.entity';

@Module({
  imports: [TypeOrmModule.forFeature([DetallePedido, Pedido, Product])],
  providers: [DetallesPedidoService],
  controllers: [DetallesPedidoController],
  exports: [TypeOrmModule, DetallesPedidoService],
})
export class DetallesPedidoModule {}
