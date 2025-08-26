import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { TaskManagerUser } from '../../users/user.entity';
import { RecurringTask } from '../recurringTask.entity';

@Entity()
export class RecurringTaskExcuse {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text', default: '' })
  content: string;

  @Column({ type: 'timestamptz' })
  date: string;

  @Column({ type: 'interval', default: '10 minutes' })
  duration: string;

  /* foreign keys */

  @ManyToOne(() => TaskManagerUser)
  owner: TaskManagerUser;

  @Column()
  recurringTaskId: number;

  @ManyToOne(() => RecurringTask, { onDelete: 'CASCADE' })
  recurringTask: RecurringTask;
}