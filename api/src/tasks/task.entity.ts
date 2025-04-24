import {
  Entity,
  Tree,
  Column,
  PrimaryGeneratedColumn,
  TreeChildren,
  TreeParent,
  ManyToOne
} from 'typeorm';
import { TaskManagerUser } from '../users/user.entity';
import { Category } from '../categories/category.entity';

@Entity()
@Tree("closure-table")
export class Task {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => TaskManagerUser)
  owner: TaskManagerUser;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column('int')
  energy: number;

  @Column('int')
  time: number;

  @Column('int')
  priority: number;

  @Column({ nullable: true })
  parentTaskId: number;

  // self-referential relationship to represent subtasks
  @TreeParent({ onDelete: 'CASCADE' })
  parentTask: Task;

  // to keep track of subtasks that belong to this task
  @TreeChildren()
  subtasks: Task[];

  @Column({ type: 'date', nullable: true })
  touchDate: string;

  @Column({ type: 'date', nullable: true })
  dueDate: string;

  @Column({ default: false })
  completed: boolean;

  @Column({ nullable: true })
  categoryId: number;

  @ManyToOne(() => Category, { onDelete: 'CASCADE' })
  category: Category;

  @Column('int', { default: 0 })
  points: number;
}