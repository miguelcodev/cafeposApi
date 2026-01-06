import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pedido } from './pedido.entity';
import { Cliente } from '../clientes/cliente.entity';
import { User } from '../users/user.entity';
import { PedidosService } from './pedidos.service';
import { PedidosController } from './pedidos.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Pedido, Cliente, User]),
  ],
  providers: [PedidosService],
  controllers: [PedidosController],
})
export class PedidosModule {}
