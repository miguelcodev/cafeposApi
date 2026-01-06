import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  IsNumber,
} from 'class-validator';

export class CreateUserDto {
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

  @IsBoolean()
  @IsOptional()
  estado?: boolean; // por defecto será true en la entidad

  // id del rol (FK)
  @IsNumber()
  @IsOptional()
  rolId?: number;
}
