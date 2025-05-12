import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToOne } from 'typeorm';
import { Task } from '../tasks/task.entity';

@Entity()
export class TaskManagerUser {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ default: false })
  isEmailConfirmed: boolean;

  @Column({ default: 'Australia/Sydney' })
  timezone: string;


  /* foreign keys */

  // keep track of all tasks belonging to user
  @OneToMany(() => Task, task => task.owner)
  tasks: Task[]
}