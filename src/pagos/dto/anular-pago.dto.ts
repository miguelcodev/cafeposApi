import { IsOptional, IsString } from 'class-validator';

export class AnularPagoDto {
  @IsString()
  @IsOptional()
  motivo?: string;
}
