import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany } from 'typeorm';
import { TaskManagerUser } from '../users/user.entity';

@Entity()
export class Task {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => TaskManagerUser)
  owner: TaskManagerUser;

  @Column()
  title: string;

  @Column('int')
  energy: number;

  @Column('int')
  time: number;

  @Column('int')
  priority: number;

  // where the parentTask should be set and updated
  @Column({ nullable: true })
  parentTaskId: number;

  // self-referential relationship to represent subtasks
  @ManyToOne(() => Task, task => task.subtasks, { nullable: true, onDelete: 'CASCADE' })
  parentTask: Task;

  // to keep track of subtasks that belong to this task
  @OneToMany(() => Task, task => task.parentTask, { onDelete: 'CASCADE' })
  subtasks: Task[];

  @Column({ nullable: true })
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