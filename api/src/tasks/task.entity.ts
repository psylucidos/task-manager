import {
  Entity,
  Tree,
  Column,
  PrimaryGeneratedColumn,
  TreeChildren,
  TreeParent,
  ManyToOne,
  OneToMany,
  Index,
} from 'typeorm';
import { TaskManagerUser } from '../users/user.entity';
import { Project } from '../projects/project.entity';
import { Event } from '../events/event.entity';
import { RecurringTask } from '../recurringTasks/recurringTask.entity';
import { TaskExcuse } from './taskExcuses/taskExcuse.entity';
import { MiniTask } from './miniTasks/miniTask.entity';

@Entity()
@Tree("closure-table")
@Index(['owner', 'projectId', 'completed'])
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
  dueDate: string;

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

  @Index()
  @ManyToOne(() => TaskManagerUser)
  owner: TaskManagerUser;

  @TreeChildren()
  subtasks: Task[];

  @OneToMany(() => MiniTask, (miniTask) => miniTask.parentTask)
  miniTasks: MiniTask[];

  @Index()
  @Column({ nullable: true })
  parentTaskId: number;

  @TreeParent({ onDelete: 'CASCADE' })
  parentTask: Task;
  
  @Column({ nullable: false })
  projectId: number;

  @ManyToOne(() => Project, { onDelete: 'CASCADE' })
  project: Project;

  @OneToMany(() => Event, (event) => event.parentTask)
  events: Event[];

  @OneToMany(() => RecurringTask, (recurringTask) => recurringTask.parentTask)
  recurringTasks: RecurringTask[];

  @OneToMany(() => TaskExcuse, excuse => excuse.task)
  excuses: TaskExcuse[];
}