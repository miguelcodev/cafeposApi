import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreatePedidoDto {
  @IsDateString()
  fecha: string;

  @IsNumber()
  total: number;

  @IsString()
  @IsOptional()
  estado?: string;

  @IsNumber()
  userId: number; // id del usuario que registra el pedido

  @IsNumber()
  clienteId: number; // id del cliente

  @IsString()
  @IsOptional()
  observacion?: string;
}
