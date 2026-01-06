import { IsOptional, IsString } from 'class-validator';

export class UpdatePagoDto {
  @IsString()
  @IsOptional()
  referencia?: string;

  @IsString()
  @IsOptional()
  estado?: string; // CONFIRMADO | ANULADO
}
