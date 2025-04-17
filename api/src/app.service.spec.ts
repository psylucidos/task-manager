import { Test, TestingModule } from '@nestjs/testing';
import { AppService } from './app.service';
import { MailService } from './mail.service';

describe('AppService', () => {
  let appService: AppService;
  let mailService: MailService;

  const mockMailService = {
    sendBugReport: jest.fn(),
    sendFeedback: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppService,
        { provide: MailService, useValue: mockMailService },
      ],
    }).compile();

    appService = module.get<AppService>(AppService);
    mailService = module.get<MailService>(MailService);
  });

  describe('reportBug', () => {
    it('should call mailService.sendBugReport with correct parameters', () => {
      const bugContent = 'There is a bug in the system';
      const userEmail = 'user@example.com';

      appService.reportBug(bugContent, userEmail);
      
      expect(mailService.sendBugReport).toHaveBeenCalledWith(bugContent, userEmail);
    });
  });

  describe('sendFeedback', () => {
    it('should call mailService.sendFeedback with correct parameters', () => {
      const feedbackContent = 'This app is amazing!';
      const userEmail = 'user@example.com';

      appService.sendFeedback(feedbackContent, userEmail);

      expect(mailService.sendFeedback).toHaveBeenCalledWith(feedbackContent, userEmail);
    });
  });
});
