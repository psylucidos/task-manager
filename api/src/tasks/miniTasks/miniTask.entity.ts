import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  Index,
} from 'typeorm';
import { TaskManagerUser } from '../../users/user.entity';
import { Task } from '../task.entity';

@Entity()
export class MiniTask {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ default: false })
  completed: boolean;

  /* metadata */

  @Column({ type: 'timestamptz', nullable: false })
  createdDate: string;

  @Column({ type: 'timestamptz', nullable: true })
  completedDate: string;

  @Column({ type: 'timestamptz', nullable: true })
  updatedDate: string;

  /* foreign keys */

  @ManyToOne(() => TaskManagerUser)
  owner: TaskManagerUser;

  @Index()
  @Column({ nullable: false })
  parentTaskId: number;

  @ManyToOne(() => Task, task => task.miniTasks, { onDelete: 'CASCADE' })
  parentTask: Task;
}