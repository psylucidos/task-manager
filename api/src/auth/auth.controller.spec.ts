import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            register: jest.fn(),
            validateUser: jest.fn(),
            login: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should register a new user', async () => {
      (service.register as jest.Mock).mockResolvedValue({ username: 'testUser', password: 'hashedPass' });
      const result = await controller.register({ username: 'testUser', password: 'testPass' });
      expect(result).toEqual({ username: 'testUser', password: 'hashedPass' });
    });
  });

  describe('login', () => {
    it('should return invalid credentials if user is not found', async () => {
      (service.validateUser as jest.Mock).mockResolvedValue(null);
      // const result = await controller.login({ username: 'testUser', password: 'testPass' });
      await expect(controller.login({ username: 'testUser', password: 'testPass' })).rejects.toThrow('Invalid credentials!');
    });

    it('should return an access token if login is successful', async () => {
      const mockUser = { username: 'testUser', id: 1 };
      (service.validateUser as jest.Mock).mockResolvedValue(mockUser);
      (service.login as jest.Mock).mockResolvedValue({ access_token: 'mockToken' });
      const result = await controller.login({ username: 'testUser', password: 'testPass' });
      expect(result).toEqual({ access_token: 'mockToken' });
    });
  });
});