import {
  Entity,
  Tree,
  Column,
  PrimaryGeneratedColumn,
  TreeChildren,
  TreeParent,
  ManyToOne,
  OneToMany
} from 'typeorm';
import { TaskManagerUser } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { Event } from 'src/events/event.entity';
import { RecurringTask } from 'src/recurringTasks/recurringTask.entity';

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

  @Column({ type: 'timestamptz', nullable: true })
  touchDate: string;

  @Column({ type: 'timestamptz', nullable: true })
  dueDate: string;

  @Column({ default: false })
  completed: boolean;

  /* foreign keys */

  @ManyToOne(() => TaskManagerUser)
  owner: TaskManagerUser;

  @TreeChildren()
  subtasks: Task[];

  @Column({ nullable: true })
  parentTaskId: number;

  @TreeParent({ onDelete: 'CASCADE' })
  parentTask: Task;
  
  @Column({ nullable: true })
  categoryId: number;

  @ManyToOne(() => Category, { onDelete: 'CASCADE' })
  category: Category;

  @OneToMany(() => Event, (event) => event.parentTask)
  events: Event[];

  @OneToMany(() => RecurringTask, (recurringTask) => recurringTask.parentTask)
  recurringTasks: RecurringTask[];
}