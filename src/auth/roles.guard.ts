import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [ctx.getHandler(), ctx.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) return true;

    const request = ctx.switchToHttp().getRequest();
    const user = request.user; // viene del JwtStrategy validate()

    const userRoleName: string | undefined = user?.rol?.name;

    if (!userRoleName) {
      throw new ForbiddenException('El usuario no tiene rol asignado');
    }

    // Soporta tanto ADMIN/VENDEDOR como Administrador/Vendedor
    const normalized = userRoleName.toUpperCase();
    const mapped =
      normalized === 'ADMINISTRADOR' ? 'ADMIN' :
      normalized === 'VENDEDOR' ? 'VENDEDOR' :
      normalized;

    const ok = requiredRoles.map(r => r.toUpperCase()).includes(mapped);
    if (!ok) throw new ForbiddenException('No tienes permisos');

    return true;
  }
}
