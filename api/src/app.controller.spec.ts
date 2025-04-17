import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MailService } from './mail.service';
import { AuthGuard } from '@nestjs/passport';
import { ExecutionContext } from '@nestjs/common';

describe('AppController', () => {
  let appController: AppController;
  let appService: AppService;

  const mockAppService = {
    reportBug: jest.fn(),
    sendFeedback: jest.fn(),
  };

  // Mocking the AuthGuard to always allow requests and inject a fake user
  const mockAuthGuard = {
    canActivate: (context: ExecutionContext) => {
      const request = context.switchToHttp().getRequest();
      request.user = { email: 'user@example.com' };
      return true;
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        { provide: AppService, useValue: mockAppService },
        { provide: MailService, useValue: {} }, // MailService is not used directly in controller
      ],
    })
      .overrideGuard(AuthGuard('jwt'))
      .useValue(mockAuthGuard)
      .compile();

    appController = module.get<AppController>(AppController);
    appService = module.get<AppService>(AppService);
  });

  describe('POST /bug', () => {
    it('should call appService.reportBug with correct data and return "Received!"', async () => {
      const bugData = { content: 'There is a bug' };
      const req = { user: { email: 'user@example.com' } };

      const result = await appController.reportBug(req, bugData);
      expect(result).toBe('Received!');
      expect(mockAppService.reportBug).toHaveBeenCalledWith(bugData.content, req.user.email);
    });
  });

  describe('POST /feedback', () => {
    it('should call appService.sendFeedback with correct data and return "Received!"', async () => {
      const feedbackData = { content: 'Love the app!' };
      const req = { user: { email: 'user@example.com' } };

      const result = await appController.feedback(req, feedbackData);
      expect(result).toBe('Received!');
      expect(mockAppService.sendFeedback).toHaveBeenCalledWith(feedbackData.content, req.user.email);
    });
  });
});
