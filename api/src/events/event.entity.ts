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
export class Event {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: 'text' , default: '' })
  description: string;

  @Column('int')
  priority: number;

  @Column({ type: 'timestamp' })
  startTime: string;

  @Column({ type: 'timestamp' })
  endTime: string;

  @Column({ default: false })
  completed: boolean;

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