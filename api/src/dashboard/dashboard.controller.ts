import { Controller, Get, UseGuards, Request, HttpCode, Post, Body } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { DateRangeDto } from './dashboard.dtos';
import { DashboardService } from './dashboard.service';
import dayjs from 'dayjs';

@Controller('dashboard')
@UseGuards(AuthGuard('jwt'))
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Post('completions')
  @HttpCode(200)
  getTaskTodoFiltered(@Request() req, @Body() dateRange: DateRangeDto): Promise<object[]> {
    return this.dashboardService.getCompletions(req.user, dayjs.utc(dateRange.startDate), dayjs.utc(dateRange.endDate));
  }

  @Post('openitems')
  @HttpCode(200)
  getOpenItemsByDays(@Request() req, @Body() dateRange: DateRangeDto): Promise<object[]> {
    return this.dashboardService.getOpenTasksByDays(req.user, dayjs.utc(dateRange.startDate), dayjs.utc(dateRange.endDate));
  }
}