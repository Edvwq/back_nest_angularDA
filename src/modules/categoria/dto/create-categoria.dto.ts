import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateCategoriaDto {
  @ApiProperty({
    example: 'Ropa',
    description: 'Nombre de la categoría',
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  nombre: string;

  @ApiPropertyOptional({
    example: 'Categoría de ropa',
    description: 'Detalle de la categoría',
  })
  @IsOptional()
  @IsString()
  detalle?: string;
}
