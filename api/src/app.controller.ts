import { Body, Controller, Post, UseGuards, Request, HttpCode, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { AuthGuard } from '@nestjs/passport';

interface BugReportData {
  content: string;
}

interface FeedbackData {
  content: string;
}

@Controller()
@UseGuards(AuthGuard('jwt'))
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('ping')
  @HttpCode(200)
  async authCheck(@Request() req): Promise<string> {
    return 'OK';
  }

  @Post('bug')
  @HttpCode(201)
  async reportBug(@Request() req, @Body() bugData: BugReportData): Promise<string> {
    this.appService.reportBug(bugData.content, req.user.email);
    return 'Received!';
  }

  @Post('feedback')
  @HttpCode(201)
  async feedback(@Request() req, @Body() feedbackData: FeedbackData): Promise<string> {
    this.appService.sendFeedback(feedbackData.content, req.user.email);
    return 'Received!';
  }
}
