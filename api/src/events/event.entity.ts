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
import { EventExcuse } from './eventExcuses/eventExcuse.entity';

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

  @Column({ type: 'timestamptz' })
  startTime: string;

  @Column({ type: 'timestamptz' })
  endTime: string;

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

  @Column({ nullable: true })
  parentTaskId: number;

  @ManyToOne(() => Task, { onDelete: 'CASCADE' })
  parentTask: Task;

  @Column({ nullable: false })
  projectId: number;

  @ManyToOne(() => Project, { onDelete: 'CASCADE' })
  project: Project;

  @OneToMany(() => EventExcuse, excuse => excuse.event)
  excuses: EventExcuse[];
}