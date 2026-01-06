import { IsEmail, IsInt, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  @IsEmail()
  email: string;

  @MinLength(6)
  password: string;

  @IsInt()
  @IsOptional()
  rolId?: number; // opcional: si no viene, asignas VENDEDOR por defecto
}
