import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UnauthorizedException, BadRequestException } from '@nestjs/common';
import { verify } from 'jsonwebtoken';

jest.mock('jsonwebtoken', () => ({
  verify: jest.fn(),
  sign: jest.fn(),
}));

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockAuthService = {
    register: jest.fn(),
    validateUser: jest.fn(),
    login: jest.fn(),
    confirmEmail: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);

    jest.clearAllMocks();
  });

  describe('register', () => {
    const validKey = 'validKey';
    const email = 'test@example.com';
    const password = 'password';

    beforeAll(() => {
      process.env.ALPHAKEY = validKey;
    });

    it('should call authService.register when key is valid', async () => {
      mockAuthService.register.mockResolvedValue({ email });

      const result = await controller.register({ email, password, key: validKey });
      expect(mockAuthService.register).toHaveBeenCalledWith(email, password);
      expect(result).toEqual({ email });
    });

    it('should throw UnauthorizedException when key is invalid', async () => {
      await expect(controller.register({ email, password, key: 'wrongKey' })).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('login', () => {
    const email = 'test@example.com';
    const password = 'password';

    it('should return token if credentials are valid', async () => {
      const user = { id: 1, email };
      const token = { access_token: 'token123' };

      mockAuthService.validateUser.mockResolvedValue(user);
      mockAuthService.login.mockResolvedValue(token);

      const result = await controller.login({ email, password });

      expect(mockAuthService.validateUser).toHaveBeenCalledWith(email, password);
      expect(mockAuthService.login).toHaveBeenCalledWith(user);
      expect(result).toEqual(token);
    });

    it('should throw UnauthorizedException if credentials are invalid', async () => {
      mockAuthService.validateUser.mockResolvedValue(null);

      await expect(controller.login({ email, password })).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('confirmEmail', () => {
    const email = 'test@example.com';
    const token = 'valid.token.here';

    it('should confirm email and return success message if token is valid', async () => {
      (verify as jest.Mock).mockReturnValue({ email });

      const result = await controller.confirmEmail(token);
      expect(authService.confirmEmail).toHaveBeenCalledWith(email);
      expect(result).toEqual({ message: 'Email confirmed successfully' });
    });

    it('should throw BadRequestException if token is invalid', async () => {
      (verify as jest.Mock).mockImplementation(() => {
        throw new Error('Invalid token');
      });

      await expect(controller.confirmEmail(token)).rejects.toThrow(BadRequestException);
    });
  });
});
