import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { MailService } from '../mail.service';
import * as bcrypt from 'bcrypt';
import { BadRequestException } from '@nestjs/common';
import { sign } from 'jsonwebtoken';

jest.mock('bcrypt', () => ({
  compare: jest.fn(),
}));

jest.mock('jsonwebtoken', () => ({
  sign: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;
  let mailService: MailService;

  const mockUsersService = {
    findOneByEmail: jest.fn(),
    createUser: jest.fn(),
    confirmEmail: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
  };

  const mockMailService = {
    sendConfirmationEmail: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: MailService, useValue: mockMailService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);
    mailService = module.get<MailService>(MailService);

    jest.clearAllMocks();
  });

  describe('validateUser', () => {
    const email = 'user@example.com';
    const password = 'password123';
    const user = {
      id: 1,
      email,
      password: 'hashed',
      isEmailConfirmed: true,
    };

    it('should return user object without password if valid', async () => {
      mockUsersService.findOneByEmail.mockResolvedValue(user);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.validateUser(email, password);
      expect(result).toEqual({ id: 1, email, isEmailConfirmed: true });
    });

    it('should return null if password is invalid', async () => {
      mockUsersService.findOneByEmail.mockResolvedValue(user);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const result = await service.validateUser(email, password);
      expect(result).toBeNull();
    });

    it('should return null if user does not exist', async () => {
      mockUsersService.findOneByEmail.mockResolvedValue(null);

      const result = await service.validateUser(email, password);
      expect(result).toBeNull();
    });

    it('should return null if email is not confirmed', async () => {
      mockUsersService.findOneByEmail.mockResolvedValue({ ...user, isEmailConfirmed: false });

      const result = await service.validateUser(email, password);
      expect(result).toBeNull();
    });
  });

  describe('login', () => {
    it('should return access_token from jwtService', async () => {
      const payload = { email: 'user@example.com', sub: 1 };
      mockJwtService.sign.mockReturnValue('signedToken');

      const result = await service.login({ email: payload.email, id: payload.sub });

      expect(mockJwtService.sign).toHaveBeenCalledWith(payload);
      expect(result).toEqual({ access_token: 'signedToken' });
    });
  });

  describe('register', () => {
    const email = 'new@example.com';
    const password = 'securePassword';
    const user = { email };

    beforeAll(() => {
      process.env.EMAIL_CONFIRM_SECRET = 'secret123';
    });

    it('should create a user and send confirmation email', async () => {
      mockUsersService.findOneByEmail.mockResolvedValue(null);
      mockUsersService.createUser.mockResolvedValue(user);
      (sign as jest.Mock).mockReturnValue('token123');

      const result = await service.register(email, password);

      expect(mockUsersService.createUser).toHaveBeenCalledWith(email, password);
      expect(mockMailService.sendConfirmationEmail).toHaveBeenCalledWith(email, 'token123');
      expect(result).toEqual(user);
    });

    it('should throw BadRequestException if email already exists', async () => {
      mockUsersService.findOneByEmail.mockResolvedValue(user);

      await expect(service.register(email, password)).rejects.toThrow(BadRequestException);
    });
  });

  describe('confirmEmail', () => {
    it('should call usersService.confirmEmail', async () => {
      const email = 'confirm@example.com';
      mockUsersService.confirmEmail.mockResolvedValue({ email });

      const result = await service.confirmEmail(email);
      expect(mockUsersService.confirmEmail).toHaveBeenCalledWith(email);
      expect(result).toEqual({ email });
    });
  });
});
