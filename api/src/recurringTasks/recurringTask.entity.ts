import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne
} from 'typeorm';
import { TaskManagerUser } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { Task } from 'src/tasks/task.entity';

@Entity()
export class RecurringTask {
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

  @Column({ type: 'date', nullable: true })
  touchDate: string;

  @Column({ type: 'date' })
  startDate: string;

  @Column({ type: 'varchar' })
  interval: string;

  @Column({ type: 'date', nullable: true })
  completionDates: string[];

  @Column('int', { default: 0 })
  points: number;

  /* foreign keys */

  @ManyToOne(() => TaskManagerUser)
  owner: TaskManagerUser;

  @Column({ nullable: true })
  parentTaskId: number;

  @ManyToOne(() => Task, { onDelete: 'CASCADE' })
  parentTask: Task;
  
  @Column({ nullable: true })
  categoryId: number;

  @ManyToOne(() => Category, { onDelete: 'CASCADE' })
  category: Category;
}