import { IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreatePagoDto {
  @IsInt()
  pedidoId: number;

  @IsInt()
  userId: number;

  @IsString()
  @IsNotEmpty()
  metodo: string; // EFECTIVO, TARJETA, YAPE, PLIN...

  @IsNumber()
  @Min(0.01)
  monto: number;

  @IsString()
  @IsOptional()
  referencia?: string;
}
