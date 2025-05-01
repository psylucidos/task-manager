import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { TaskManagerUser } from '../users/user.entity';
import { Task } from '../tasks/task.entity';

@Entity()
export class Excuse {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text', default: '' })
  content: string;

  @Column({ type: 'timestamptz' })
  date: string;

  /* foreign keys */

  @ManyToOne(() => TaskManagerUser)
  owner: TaskManagerUser;

  @Column()
  taskId: number;

  @ManyToOne(() => Task, { onDelete: 'CASCADE' })
  task: Task;
}