import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { TaskManagerUser } from 'src/users/user.entity';
import { Task } from 'src/tasks/task.entity';

@Entity()
export class Excuse {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  content: string;

  @Column()
  date: string

  @ManyToOne(() => TaskManagerUser)
  owner: TaskManagerUser;

  @Column()
  taskId: number;

  @ManyToOne(() => Task, { onDelete: 'CASCADE' })
  task: Task;
}