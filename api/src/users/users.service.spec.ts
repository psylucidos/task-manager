import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TaskManagerUser } from './user.entity';
import { Repository } from 'typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

const mockUserRepo = () => ({
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
});

describe('UsersService', () => {
  let service: UsersService;
  let repo: jest.Mocked<Repository<TaskManagerUser>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(TaskManagerUser),
          useFactory: mockUserRepo,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repo = module.get(getRepositoryToken(TaskManagerUser));
  });

  describe('findOneByEmail', () => {
    it('should return user by email', async () => {
      const mockUser = { id: 1, email: 'test@example.com' };
      repo.findOne.mockResolvedValue(mockUser as TaskManagerUser);

      const result = await service.findOneByEmail('test@example.com');
      expect(result).toEqual(mockUser);
      expect(repo.findOne).toHaveBeenCalledWith({ where: { email: 'test@example.com' } });
    });

    it('should return undefined if user not found', async () => {
      repo.findOne.mockResolvedValue(undefined);
      const result = await service.findOneByEmail('unknown@example.com');
      expect(result).toBeUndefined();
    });
  });

  describe('confirmEmail', () => {
    it('should confirm email if user exists and not confirmed', async () => {
      const user = { email: 'test@example.com', isEmailConfirmed: false };
      const savedUser = { ...user };
      repo.findOne.mockResolvedValue(user as TaskManagerUser);
      repo.save.mockResolvedValue(savedUser as TaskManagerUser);

      const result = await service.confirmEmail('test@example.com');
      expect(result).toHaveProperty('email', 'test@example.com');
      expect(result).not.toHaveProperty('password');
      expect(repo.save).toHaveBeenCalledWith(expect.objectContaining({ isEmailConfirmed: true }));
    });

    it('should throw if user not found', async () => {
      repo.findOne.mockResolvedValue(null);
      await expect(service.confirmEmail('missing@example.com')).rejects.toThrow(NotFoundException);
    });

    it('should throw if user already confirmed', async () => {
      repo.findOne.mockResolvedValue({ isEmailConfirmed: true } as TaskManagerUser);
      await expect(service.confirmEmail('test@example.com')).rejects.toThrow(BadRequestException);
    });
  });

  describe('createUser', () => {
    it('should create and return new user with hashed password removed', async () => {
      const email = 'new@example.com';
      const password = 'securePassword';
      const hashedPassword = 'hashedPassword';
      const mockCreatedUser = { email, password: hashedPassword };

      jest.spyOn(bcrypt, 'hash').mockResolvedValue(hashedPassword);
      repo.create.mockReturnValue(mockCreatedUser as TaskManagerUser);
      repo.save.mockResolvedValue({ ...mockCreatedUser } as TaskManagerUser);

      const result = await service.createUser(email, password);
      expect(bcrypt.hash).toHaveBeenCalledWith(password, 10);
      expect(repo.create).toHaveBeenCalledWith({ email, password: hashedPassword });
      expect(result).not.toHaveProperty('password');
      expect(result.email).toEqual(email);
    });
  });
});
