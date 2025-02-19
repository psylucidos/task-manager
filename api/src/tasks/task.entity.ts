import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany } from 'typeorm';
import { User } from '../users/user.entity';

@Entity()
export class Task {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User)
  owner: User;

  @Column()
  title: string;

  @Column('int')
  energy: number;

  @Column('int')
  time: number;

  @Column('int')
  priority: number;

  // Self-referential relationship to represent subtasks
  @ManyToOne(() => Task, task => task.subtasks, { nullable: true })
  parentTask: Task;

  // To keep track of subtasks that belong to this task
  @OneToMany(() => Task, task => task.parentTask)
  subtasks: Task[];

  @Column({ default: '' })
  touchDate: string;

  @Column({ nullable: true })
  dueDate: string;

  @Column({ default: false })
  completed: boolean;

  @Column({ default: 'uncategorized' })
  category: string;

  @Column('int', { default: 0 })
  points: number;
}