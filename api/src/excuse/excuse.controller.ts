import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request } from '@nestjs/common';
import { ExcuseService } from './excuse.service';
import { Excuse } from './excuse.entity';
import { AuthGuard } from '@nestjs/passport';
import { CreateExcuseDto, UpdateExcuseDto } from './excuse.dtos';

@Controller('excuse')
@UseGuards(AuthGuard('jwt'))
export class ExcuseController {
  constructor(private readonly excuseService: ExcuseService) {}

  @Get('get')
  getTasks(@Request() req): Promise<Excuse[]> {
    return this.excuseService.findExcuses(req.user);
  }

  @Get('get/:id')
  getById(
    @Request() req, 
    @Param('id') id: number
  ): Promise<Excuse> {
    return this.excuseService.findExcuseById(req.user, id);
  }

  @Post('create')
  createCategory(@Request() req, @Body() excuseData: CreateExcuseDto): Promise<Excuse> {
    return this.excuseService.createExcuse(req.user, excuseData);
  }

  @Put('update/:id')
  updateCategory(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: UpdateExcuseDto,
  ): Promise<Excuse> {
    const { content } = updateData;
    return this.excuseService.updateExcuse(id, content, req.user);
  }

  @Delete('delete/:id')
  deleteById(
    @Request() req,
    @Param('id') id: number
  ): Promise<Object> {
    return this.excuseService.deleteExcuse(req.user, id);
  }
}