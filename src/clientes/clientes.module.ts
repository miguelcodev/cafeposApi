import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cliente } from './cliente.entity';
import { ClientesService } from './clientes.service';
import { ClientesController } from './clientes.controller';
import { User } from '../users/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Cliente, User])],
  providers: [ClientesService],
  controllers: [ClientesController],
  exports: [TypeOrmModule, ClientesService],
})
export class ClientesModule {}
