import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskManagerUser } from './user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(TaskManagerUser)
    private usersRepository: Repository<TaskManagerUser>,
  ) {}

  async findOneByUsername(username: string): Promise<TaskManagerUser | undefined> {
    return this.usersRepository.findOne({ where: { username } });
  }

  async createUser(username: string, password: string): Promise<TaskManagerUser> {
    const hashedPassword: any = await bcrypt.hash(password, 10);
    const user: TaskManagerUser = this.usersRepository.create({ username, password: hashedPassword });
    return this.usersRepository.save(user);
  }
}