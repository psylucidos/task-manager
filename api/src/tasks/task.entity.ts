import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { User } from '../users/user.entity';

@Entity()
export class Task {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User)
  owner: User;

  @Column()
  title: string;

  @Column('int')
  energy: number;

  @Column('int')
  time: number;

  @Column('int')
  priority: number;

  @Column({ nullable: true }) // tasks point upstream to parent tasks, hence a task can only be dependent on one task
  dependency: number;

  @Column({ default: '' })
  touchDate: string;

  @Column({ nullable: true })
  dueDate: string;

  @Column({ default: false })
  completed: boolean;

  @Column({ default: 'uncategorized' })
  category: string;

  @Column('int', { default: 0 })
  points: number;
}