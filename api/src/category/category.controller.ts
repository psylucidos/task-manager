import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request } from '@nestjs/common';
import { CategoryService } from './category.service';
import { Category } from './category.entity';
import { AuthGuard } from '@nestjs/passport';
import { CreateCategoryDto, UpdateCategoryDto } from './category.dtos';

@Controller('category')
@UseGuards(AuthGuard('jwt'))
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get('get')
  getTasks(@Request() req): Promise<Category[]> {
    return this.categoryService.findCategories(req.user);
  }

  @Get('get/:id')
  getById(
    @Request() req, 
    @Param('id') id: number
  ): Promise<Category> {
    return this.categoryService.findCategoryById(req.user, id);
  }

  @Post('create')
  createCategory(@Request() req, @Body() categoryData: CreateCategoryDto): Promise<Category> {
    const { name } = categoryData;
    return this.categoryService.createCategory(req.user, name);
  }

  @Put('update/:id')
  updateCategory(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: UpdateCategoryDto,
  ): Promise<Category> {
    return this.categoryService.updateCategory(id, updateData, req.user);
  }

  @Delete('delete/:id')
  deleteById(
    @Request() req,
    @Param('id') id: number
  ): Promise<Object> {
    return this.categoryService.deleteCategory(req.user, id);
  }
}