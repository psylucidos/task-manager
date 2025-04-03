import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { TaskManagerUser } from 'src/users/user.entity';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            findOne: jest.fn(),
            createUser: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('mockToken'),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateUser', () => {
    it('should return null if user does not exist', async () => {
      (usersService.findOne as jest.Mock).mockResolvedValue(null);
      const result: Object | null = await service.validateUser('testUser', 'testPass');
      expect(result).toBeNull();
    });

    it('should return null if password is incorrect', async () => {
      const mockUser: Object = { username: 'testUser', password: await bcrypt.hash('testPass', 10) };
      (usersService.findOne as jest.Mock).mockResolvedValue(mockUser);
      const result: Object | null = await service.validateUser('testUser', 'wrongPass');
      expect(result).toBeNull();
    });

    it('should return user object if validation is successful', async () => {
      const mockUser: Object = { username: 'testUser', password: await bcrypt.hash('testPass', 10) };
      (usersService.findOne as jest.Mock).mockResolvedValue(mockUser);
      const result: Object | null = await service.validateUser('testUser', 'testPass');
      expect(result).toEqual({ username: 'testUser' });
    });
  });

  describe('login', () => {
    it('should return an access token', async () => {
      const user: Object = { username: 'testUser', id: 1 };
      const result: Object = await service.login(user);
      expect(result).toEqual({ access_token: 'mockToken' });
    });
  });

  describe('register', () => {
    it('should create a new user', async () => {
      const mockUser: Object = { username: 'testUser', password: 'hashedPass' };
      (usersService.createUser as jest.Mock).mockResolvedValue(mockUser);
      const result: Object = await service.register('testUser', 'testPass');
      expect(result).toEqual(mockUser);
    });
  });
});