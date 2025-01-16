import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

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
}