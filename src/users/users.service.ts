import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
  ) {}

  async create(data: CreateUserDto) {
    const { rolId, ...rest } = data;

    const user = this.usersRepo.create(rest);

    if (rolId) {
      // seteamos la relación por id, sin hacer query
      user.rol = { id: rolId } as any;
    }

    return this.usersRepo.save(user);
  }

  findAll() {
    // traemos también el rol
    return this.usersRepo.find({ relations: ['rol'] });
  }

  async findOne(id: number) {
    const user = await this.usersRepo.findOne({
      where: { id },
      relations: ['rol'],
    });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  async update(id: number, data: UpdateUserDto) {
    const user = await this.findOne(id);

    const { rolId, ...rest } = data;

    Object.assign(user, rest);

    if (rolId !== undefined) {
      user.rol = rolId ? ({ id: rolId } as any) : null;
    }

    return this.usersRepo.save(user);
  }

  async remove(id: number) {
    const user = await this.findOne(id);
    return this.usersRepo.remove(user);
  }
}
