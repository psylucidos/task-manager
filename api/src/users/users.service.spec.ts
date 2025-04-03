import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TaskManagerUser } from './user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

describe('UsersService', () => {
  let service: UsersService;
  let usersRepository: Repository<TaskManagerUser>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(TaskManagerUser),
          useValue: {
            create: jest.fn().mockReturnValue({}),
            save: jest.fn().mockImplementation((user) => Promise.resolve(user)),
            findOne: jest.fn().mockImplementation((options) => Promise.resolve(null)),
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    usersRepository = module.get<Repository<TaskManagerUser>>(getRepositoryToken(TaskManagerUser));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findOne', () => {
    it('should find a user by username', async () => {
      const mockUser: Partial<TaskManagerUser> = { username: 'testUser', password: 'hashedPass' };
      (usersRepository.findOne as jest.Mock).mockResolvedValue(mockUser);
      const result: TaskManagerUser = await service.findOne('testUser');
      expect(result).toEqual(mockUser);
    });
  });

  describe('createUser', () => {
    it('should create a new user', async () => {
      const mockUser: Partial<TaskManagerUser> = { username: 'testUser', password: 'hashedPass' };
      (usersRepository.create as jest.Mock).mockReturnValue(mockUser);
      (usersRepository.save as jest.Mock).mockResolvedValue(mockUser);
      const result: TaskManagerUser = await service.createUser('testUser', 'testPass');
      expect(result).toEqual(mockUser);
    });
  });
});