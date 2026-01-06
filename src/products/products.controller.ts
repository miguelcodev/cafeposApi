import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Patch,
  Query,
  DefaultValuePipe,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // --- CREA PRODUCTO NORMAL (body trae categoriaId opcional) ---
  @Post()
  create(@Body() body: CreateProductDto) {
    return this.productsService.create(body);
  }

  // --- CREA PRODUCTO ASOCIADO A UNA CATEGORÍA (categoryId en la URL) ---
  @Post('category/:categoryId')
  createWithCategory(
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Body() body: CreateProductDto,
  ) {
    // inyectamos el categoryId en el DTO antes de mandarlo al service
    return this.productsService.create({
      ...body,
      categoriaId: categoryId,
    });
  }

  @Get()
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.productsService.findAll(page, limit);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateProductDto,
  ) {
    return this.productsService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.remove(id);
  }

  // --- ASIGNAR / CAMBIAR CATEGORÍA DE UN PRODUCTO EXISTENTE ---
  @Patch(':id/category/:categoryId')
  assignCategory(
    @Param('id', ParseIntPipe) id: number,
    @Param('categoryId', ParseIntPipe) categoryId: number,
  ) {
    const dto: UpdateProductDto = { categoriaId: categoryId } as any;
    return this.productsService.update(id, dto);
  }

  // --- QUITAR CATEGORÍA DE UN PRODUCTO (dejar null) ---
  @Patch(':id/category')
  removeCategory(@Param('id', ParseIntPipe) id: number) {
    const dto: UpdateProductDto = { categoriaId: null } as any;
    return this.productsService.update(id, dto);
  }
}
