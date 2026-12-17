import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, Index } from 'typeorm';
import { TaskManagerUser } from '../../users/user.entity';
import { Task } from '../task.entity';

@Entity()
export class TaskExcuse {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text', default: '' })
  content: string;

  @Column({ type: 'interval', default: '10 minutes' })
  duration: string;

  @Column({ type: 'timestamptz' })
  date: string;

  /* foreign keys */

  @ManyToOne(() => TaskManagerUser)
  owner: TaskManagerUser;

  @Index()
  @Column()
  taskId: number;

  @ManyToOne(() => Task, { onDelete: 'CASCADE' })
  task: Task;
}