import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany
} from 'typeorm';
import { TaskManagerUser } from '../users/user.entity';
import { Project } from '../projects/project.entity';
import { Task } from '../tasks/task.entity';
import { RecurringTaskExcuse } from './recurringTaskExcuses/recurringTaskExcuse.entity';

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

  @Column({ type: 'timestamptz' })
  startDate: string;

  @Column({ type: 'varchar' })
  interval: string;

  @Column({ type: 'varchar', array: true, nullable: true })
  selectedDays: string[];

  @Column({ type: 'boolean', default: false })
  permanentlyCompleted: boolean;

  /* metadata */

  @Column({ type: 'timestamptz', nullable: false })
  createdDate: string;

  @Column({ type: 'timestamptz', nullable: true })
  permanentlyCompletedDate: string;

  @Column({ type: 'timestamptz', nullable: true })
  updatedDate: string;

  /* foreign keys */

  @ManyToOne(() => TaskManagerUser)
  owner: TaskManagerUser;

  @OneToMany(() => RecurringTaskCompletion, completion => completion.recurringTask)
  completions: RecurringTaskCompletion[];

  @Column({ nullable: true })
  parentTaskId: number;

  @ManyToOne(() => Task, { onDelete: 'CASCADE' })
  parentTask: Task;
  
  @Column({ nullable: false })
  projectId: number;

  @ManyToOne(() => Project, { onDelete: 'CASCADE' })
  project: Project;

  @OneToMany(() => RecurringTaskExcuse, excuse => excuse.recurringTask)
  excuses: RecurringTaskExcuse[];
}

@Entity()
export class RecurringTaskCompletion {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => RecurringTask, task => task.completions, { onDelete: 'CASCADE' })
  recurringTask: RecurringTask;

  @ManyToOne(() => TaskManagerUser)
  owner: TaskManagerUser;

  @Column({ type: 'timestamptz' })
  completedDate: string;
}