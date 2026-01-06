import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
} from 'class-validator';

export class CreateClienteDto {
  @IsString()
  @IsNotEmpty()
  nombres: string;

  @IsString()
  @IsNotEmpty()
  apellidos: string;

  @IsString()
  @IsOptional()
  razonsocial?: string;

  @IsString()
  @IsNotEmpty()
  tipodoc: string;

  @IsString()
  @IsNotEmpty()
  nrodoc: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  telefono?: string;

  @IsBoolean()
  @IsOptional()
  estado?: boolean;

  // FK al usuario que registra el cliente
  @IsNumber()
  @IsNotEmpty()
  userId: number;
}
