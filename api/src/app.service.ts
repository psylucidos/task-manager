import { Injectable } from '@nestjs/common';
import { MailService } from './mail.service';

@Injectable()
export class AppService {
  constructor(
    private mailService: MailService
  ) {}
  reportBug(bugContent: string, userEmail: string): void {
    this.mailService.sendBugReport(bugContent, userEmail);
  }

  sendFeedback(feedBackContent: string, userEmail: string): void {
    this.mailService.sendFeedback(feedBackContent, userEmail);
  }
}
