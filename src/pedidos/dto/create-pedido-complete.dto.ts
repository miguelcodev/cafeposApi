import {
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class PedidoDetalleDto {
  @IsInt()
  productId: number;

  @IsInt()
  @Min(1)
  cantidad: number;

  @IsNumber()
  @Min(0)
  precio_unitario: number;
}

export class CreatePedidoCompleteDto {
  @IsInt()
  userId: number;

  @IsInt()
  clienteId: number;

  @IsString()
  @IsOptional()
  observacion?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PedidoDetalleDto)
  detalles: PedidoDetalleDto[];
}
