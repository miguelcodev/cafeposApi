import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';
import { Category } from '../categories/category.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepo: Repository<Product>,
     @InjectRepository(Category)
    private readonly categoriesRepo: Repository<Category>,
  ) {}

  async create(data: CreateProductDto) : Promise<Product> {
      let categoria: Category | null = null;

      if(data.categoriaId) {
        categoria = await this.categoriesRepo.findOne({
          where: {id: data.categoriaId}});      
       
          if(!categoria) {
          throw new NotFoundException(`Category ${data.categoriaId} not found`);
        } 
      }

      const product = this.productsRepo.create({
        ...data,
        ...(categoria && { categoria }),
      });


      const saved = await this.productsRepo.save(product);

    // 👇 volvemos a leer con relations para garantizar categoria.name
    const result = await this.productsRepo.findOne({
      where: { id: saved.id },
      relations: ['categoria'],
    });

    if (!result) {
      throw new NotFoundException(`Product ${saved.id} not found`);
    }

    return result;

    // const { categoriaId, ...rest } = data;

    // const product = this.productsRepo.create(rest);

    // if (categoriaId) {
    //   // Solo seteamos la relación por id (no hace query)
    //   product.categoria = { id: categoriaId } as any;
    // }

    // return this.productsRepo.save(product);
  }

  async findAll(page = 1, limit = 10) {
    // límites razonables
    limit = Math.min(limit, 100);

    const [data, total] = await this.productsRepo.findAndCount({
      relations: ['categoria'],
      order: { id: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  }

  async findOne(id: number) {
    const product = await this.productsRepo.findOne({
      where: { id },
      relations: ['categoria'],
    });
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    return product;
  }

  // async update(id: number, data: UpdateProductDto) {
  //   const product = await this.findOne(id);

  //   const { categoriaId, ...rest } = data;

  //   Object.assign(product, rest);

  //   if (categoriaId !== undefined) {
  //     product.categoria = categoriaId
  //       ? ({ id: categoriaId } as any)
  //       : null;
  //   }

  //   return this.productsRepo.save(product);
  // }


  /**
   * Actualiza un producto y devuelve el resultado con la categoría cargada
   */
  async update(id: number, dto: UpdateProductDto): Promise<Product> {
    const product = await this.productsRepo.findOne({ where: { id } });

    if (!product) {
      throw new NotFoundException(`Producto con id ${id} no encontrado`);
    }

    // Actualizar categoría si viene el campo
    if (dto.categoriaId !== undefined) {
      if (dto.categoriaId === null) {
        product.categoria = undefined;
      } else {
        const categoria = await this.categoriesRepo.findOne({
          where: { id: dto.categoriaId },
        });

        if (!categoria) {
          throw new BadRequestException(
            `La categoría con id ${dto.categoriaId} no existe`,
          );
        }

        product.categoria = categoria;
      }
    }

    // Actualizar campos simples
    Object.assign(product, dto);

    await this.productsRepo.save(product);

    // 👇 devolvemos con relations
    const result = await this.productsRepo.findOne({
      where: { id: product.id },
      relations: ['categoria'],
    });

    if (!result) {
      throw new NotFoundException(`Product ${product.id} not found`);
    }

    return result;
  }



  async remove(id: number) {
    const product = await this.findOne(id);
    return this.productsRepo.remove(product);
  }
}
