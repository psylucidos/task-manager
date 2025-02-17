import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { User } from '../users/user.entity';

@Entity()
export class Task {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column('int')
  energy: number;

  @Column('int')
  time: number;

  @Column('int')
  priority: number;

  @Column({ nullable: true })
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

  @ManyToOne(() => User, user => user.tasks)
  owner: User;
}