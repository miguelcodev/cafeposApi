import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PagosService } from './pagos.service';
import { PagosController } from './pagos.controller';
import { Pago } from './pago.entity';
import { Pedido } from '../pedidos/pedido.entity';
import { User } from '../users/user.entity';
import { Product } from '../products/product.entity';
import { DetallePedido } from '../detalles-pedido/detalle-pedido.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Pago, Pedido, User, Product, DetallePedido])],
  providers: [PagosService],
  controllers: [PagosController],
})
export class PagosModule {}
