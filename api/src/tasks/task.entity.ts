import {
  Entity,
  Tree,
  Column,
  PrimaryGeneratedColumn,
  TreeChildren,
  TreeParent,
  TreeLevelColumn,
  ManyToOne
} from 'typeorm';
import { TaskManagerUser } from '../users/user.entity';
import { IsOptional } from 'class-validator';

@Entity()
@Tree("closure-table")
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
  @TreeParent({ onDelete: 'CASCADE' })
  parentTask: Task;

  // to keep track of subtasks that belong to this task
  @TreeChildren()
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