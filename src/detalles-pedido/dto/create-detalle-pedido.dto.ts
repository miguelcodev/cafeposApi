import { IsInt, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateDetallePedidoDto {
  @IsInt()
  @Min(1)
  pedidoId: number;

  @IsInt()
  @Min(1)
  productId: number;

  @IsInt()
  @Min(1)
  cantidad: number;

  @IsNumber()
  @Min(0)
  precio_unitario: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  subtotal?: number; // si no viene, lo calculamos en el service
}
