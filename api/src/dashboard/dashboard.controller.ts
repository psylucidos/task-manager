import { Controller, Get, UseGuards, Request, HttpCode, Post, Body } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CompletionsDto } from './dashboard.dtos';
import { DashboardService } from './dashboard.service';
import dayjs from 'dayjs';

@Controller('dashboard')
@UseGuards(AuthGuard('jwt'))
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Post('completions')
  @HttpCode(200)
  getTaskTodoFiltered(@Request() req, @Body() dateRange: CompletionsDto): Promise<object[]> {
    return this.dashboardService.findCompletions(req.user, dayjs.utc(dateRange.startDate), dayjs.utc(dateRange.endDate));
  }
}