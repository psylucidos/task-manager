import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskManagerUser } from './user.entity';
import * as bcrypt from 'bcrypt';
import { Project } from 'src/projects/project.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(TaskManagerUser)
    private usersRepository: Repository<TaskManagerUser>,
    @InjectRepository(Project)
    private projectsRepository: Repository<Project>
  ) {}

  async findOneByEmail(email: string): Promise<TaskManagerUser | undefined> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async confirmEmail(email: string): Promise<TaskManagerUser> {
    const user = await this.usersRepository.findOne({ where: { email } });
    if (!user) throw new NotFoundException('No user registered with this email!');
    if (user?.isEmailConfirmed) throw new BadRequestException('User already email verified!');
    user.isEmailConfirmed = true;
    const savedUser = await this.usersRepository.save(user);
    delete savedUser.password;
    return savedUser;
  }

  async createUser(email: string, password: string): Promise<TaskManagerUser> {
    const hashedPassword: any = await bcrypt.hash(password, 10);
    const user: TaskManagerUser = this.usersRepository.create({ email, password: hashedPassword });
    const createdUser: TaskManagerUser = await this.usersRepository.save(user);
    const project: Project = await this.projectsRepository.create({
      owner: createdUser,
      name: 'Personal',
      isBaseProject: true,
    });
    const createdProject: Project = await this.projectsRepository.save(project);
    if (createdProject) {
      delete createdUser.password;
      return createdUser;
    } else {
      throw new InternalServerErrorException('Unable to create project for new user!');
    }
  }
}