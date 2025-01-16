import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

describe('UsersService', () => {
  let service: UsersService;
  let usersRepository: Repository<User>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            create: jest.fn().mockReturnValue({}),
            save: jest.fn().mockImplementation((user) => Promise.resolve(user)),
            findOne: jest.fn().mockImplementation((options) => Promise.resolve(null)),
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    usersRepository = module.get<Repository<User>>(getRepositoryToken(User));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findOne', () => {
    it('should find a user by username', async () => {
      const mockUser = { username: 'testUser', password: 'hashedPass' };
      (usersRepository.findOne as jest.Mock).mockResolvedValue(mockUser);
      const result = await service.findOne('testUser');
      expect(result).toEqual(mockUser);
    });
  });

  describe('createUser', () => {
    it('should create a new user', async () => {
      const mockUser = { username: 'testUser', password: 'hashedPass' };
      (usersRepository.create as jest.Mock).mockReturnValue(mockUser);
      (usersRepository.save as jest.Mock).mockResolvedValue(mockUser);
      const result = await service.createUser('testUser', 'testPass');
      expect(result).toEqual(mockUser);
    });
  });
});