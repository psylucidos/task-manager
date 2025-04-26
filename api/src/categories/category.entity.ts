import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { TaskManagerUser } from '../users/user.entity';

@Entity()
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  /* foreign keys */

  @ManyToOne(() => TaskManagerUser)
  owner: TaskManagerUser;
}