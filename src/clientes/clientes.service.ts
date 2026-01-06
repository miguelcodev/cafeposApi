import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cliente } from './cliente.entity';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';
import { User } from '../users/user.entity'; 

@Injectable()
export class ClientesService {
  constructor(
    @InjectRepository(Cliente)
    private readonly clientesRepo: Repository<Cliente>,
  ) {}

//   async create(data: CreateClienteDto) {
//     const { userId, ...rest } = data;

//     const cliente = this.clientesRepo.create(rest as any);
//     // setear relación con User por id sin hacer query
//     cliente.user = { id: userId } as User;

//     return this.clientesRepo.save(cliente);
//   }

async create(data: CreateClienteDto) {
    const { userId, ...rest } = data;

    // Creamos el cliente incluyendo directamente la relación user
    const cliente = this.clientesRepo.create({
      ...rest,
      user: { id: userId } as User, // ⬅️ aquí el cambio
    });

    return this.clientesRepo.save(cliente);
  }

  findAll() {
    return this.clientesRepo.find({
      relations: ['user'],
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const cliente = await this.clientesRepo.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!cliente) {
      throw new NotFoundException(`Cliente ${id} no encontrado`);
    }

    return cliente;
  }

  async update(id: number, data: UpdateClienteDto) {
    const cliente = await this.findOne(id);

    const { userId, ...rest } = data;

    Object.assign(cliente, rest);

    if (userId !== undefined) {
      cliente.user = { id: userId } as any;
    }

    return this.clientesRepo.save(cliente);
  }

  async remove(id: number) {
    const cliente = await this.findOne(id);
    return this.clientesRepo.remove(cliente);
  }
}
