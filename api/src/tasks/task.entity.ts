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

  @Column()
  title: string;

  @Column({ type: 'text', default: '' })
  description: string;

  @Column('int')
  energy: number;

  @Column('int')
  time: number;

  @Column('int')
  priority: number;

  @Column({ type: 'timestamp', nullable: true })
  touchDate: string;

  @Column({ type: 'timestamp', nullable: true })
  dueDate: string;

  @Column({ default: false })
  completed: boolean;

  @Column('int', { default: 0 })
  points: number;

  /* foreign keys */

  @ManyToOne(() => TaskManagerUser)
  owner: TaskManagerUser;

  @Column({ nullable: true })
  parentTaskId: number;

  @TreeParent({ onDelete: 'CASCADE' })
  parentTask: Task;

  @TreeChildren()
  subtasks: Task[];
  
  @Column({ nullable: true })
  categoryId: number;

  @ManyToOne(() => Category, { onDelete: 'CASCADE' })
  category: Category;
}