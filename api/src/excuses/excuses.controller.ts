import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Request, HttpCode } from '@nestjs/common';
import { ExcusesService } from './excuses.service';
import { Excuse } from './excuse.entity';
import { AuthGuard } from '@nestjs/passport';
import { CreateExcuseDto, UpdateExcuseDto } from './excuses.dtos';

@Controller('excuses')
@UseGuards(AuthGuard('jwt'))
export class ExcusesController {
  constructor(private readonly excusesService: ExcusesService) {}

  @Get('get')
  @HttpCode(200)
  getExcuses(@Request() req): Promise<Excuse[]> {
    return this.excusesService.findExcuses(req.user);
  }

  @Get('count/:timescale')
  @HttpCode(200)
  getExcusesCountByTimerange(
    @Request() req, 
    @Param('timescale') timescale: string
  ): Promise<Object[]> {
    return this.excusesService.findExcusesCountByTimescale(req.user, timescale);
  }

  @Get('get/:id')
  @HttpCode(200)
  getExcuseById(
    @Request() req, 
    @Param('id') id: number
  ): Promise<Excuse> {
    return this.excusesService.findExcuseById(req.user, id);
  }

  @Post('create')
  @HttpCode(201)
  createExcuse(@Request() req, @Body() excuseData: CreateExcuseDto): Promise<Excuse> {
    return this.excusesService.createExcuse(req.user, excuseData);
  }

  @Put('update/:id')
  @HttpCode(200)
  updateExcuse(
    @Request() req,
    @Param('id') id: number,
    @Body() updateData: UpdateExcuseDto,
  ): Promise<Excuse> {
    const { content } = updateData;
    return this.excusesService.updateExcuse(req.user, id, content);
  }

  @Delete('delete/:id')
  @HttpCode(200)
  deleteExcuseById(
    @Request() req,
    @Param('id') id: number
  ): Promise<Object> {
    return this.excusesService.deleteExcuse(req.user, id);
  }
}