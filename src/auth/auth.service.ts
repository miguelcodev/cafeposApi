import { BadRequestException,Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../users/user.entity';
import { Role } from '../roles/role.entity';
import { RegisterDto } from './dto/register.dto';
import { DeepPartial } from 'typeorm';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
     @InjectRepository(Role) private readonly rolesRepo: Repository<Role>,
    private readonly jwtService: JwtService,
  ) {}

  // async login(email: string, password: string) {
  //   const user = await this.usersRepo.findOne({
  //     where: { email },
  //     relations: ['rol'],
  //   });

  //   if (!user) throw new UnauthorizedException('Credenciales inválidas');

  //   const ok = await bcrypt.compare(password, user.password);
  //   if (!ok) throw new UnauthorizedException('Credenciales inválidas');

  //   const payload = { sub: user.id, email: user.email };
  //   const access_token = await this.jwtService.signAsync(payload);

  //   return {
  //     access_token,
  //     user: {
  //       id: user.id,
  //       email: user.email,
  //       name: user.name,
  //       rol: user.rol?.name,
  //     },
  //   };
  // }

  async register(data: RegisterDto) {
    const exists = await this.usersRepo.findOne({ where: { email: data.email } });
    if (exists) throw new BadRequestException('El email ya está registrado');

    // rol por defecto: VENDEDOR (si no envían rolId)
    let role: Role | null = null;

    if (data.rolId) {
      role = await this.rolesRepo.findOne({ where: { id: data.rolId } });
      if (!role) throw new BadRequestException('rolId no válido');
    } else {
      // busca rol "VENDEDOR" o "Vendedor" (según tu BD)
      role =
        (await this.rolesRepo.findOne({ where: { name: 'VENDEDOR' } })) ||
        (await this.rolesRepo.findOne({ where: { name: 'Vendedor' } })) ||
        null;
    }

    const saltRounds = 10;
    const hashed = await bcrypt.hash(data.password, saltRounds);

    const user = this.usersRepo.create({
      name: data.name ,
      lastName: data.lastName ?? null,
      email: data.email,
      password: hashed,
      estado: true,
      rol: role ?? null,
    } as DeepPartial<User>);

    const saved = await this.usersRepo.save(user);

    return {
      id: saved.id,
      name: saved.name,
      lastName: saved.lastName,
      email: saved.email,
      rol: saved.rol?.name ?? null,
    };
  }

  async login(email: string, password: string) {
    const user = await this.usersRepo.findOne({
      where: { email },
      relations: ['rol'],
    });

    if (!user) throw new UnauthorizedException('Credenciales inválidas');

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) throw new UnauthorizedException('Credenciales inválidas');

    const payload = { sub: user.id, email: user.email };
    const access_token = await this.jwtService.signAsync(payload);

    return {
      access_token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        rol: user.rol?.name ?? null,
      },
    };
  }




}
