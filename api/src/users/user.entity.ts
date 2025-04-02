import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToOne } from 'typeorm';
import { Task } from '../tasks/task.entity';

@Entity()
export class TaskManagerUser {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  username: string;

  @Column()
  password: string;

  // keep track of all tasks belonging to user
  @OneToMany(() => Task, task => task.owner)
  tasks: Task[]
}