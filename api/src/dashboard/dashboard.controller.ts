import { Controller, Get, UseGuards, Request, HttpCode } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
// import { dto } from './dashboard.dtos';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
@UseGuards(AuthGuard('jwt'))
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('completions')
  @HttpCode(200)
  getTaskTodoFiltered(@Request() req): Promise<[]> {
    return this.dashboardService.findCompletions(req.user);
  }
}