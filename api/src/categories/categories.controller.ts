import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request, HttpCode } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { Category } from './category.entity';
import { AuthGuard } from '@nestjs/passport';
import { CreateCategoryDto, UpdateCategoryDto } from './categories.dtos';

@Controller('categories')
@UseGuards(AuthGuard('jwt'))
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get('get')
  @HttpCode(200)
  getCategories(@Request() req): Promise<Category[]> {
    return this.categoriesService.findCategories(req.user);
  }

  @Get('get/:id')
  @HttpCode(200)
  getCategoryById(
    @Request() req, 
    @Param('id') id: number
  ): Promise<Category> {
    return this.categoriesService.findCategoryById(req.user, id);
  }

  @Post('create')
  @HttpCode(201)
  createCategory(@Request() req, @Body() categoryData: CreateCategoryDto): Promise<Category> {
    const { name } = categoryData;
    return this.categoriesService.createCategory(req.user, name);
  }

  @Put('update/:id')
  @HttpCode(200)
  updateCategory(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: UpdateCategoryDto,
  ): Promise<Category> {
    return this.categoriesService.updateCategory(req.user, id, updateData);
  }

  @Delete('delete/:id')
  @HttpCode(200)
  deleteCategoryById(
    @Request() req,
    @Param('id') id: number
  ): Promise<Object> {
    return this.categoriesService.deleteCategory(req.user, id);
  }
}