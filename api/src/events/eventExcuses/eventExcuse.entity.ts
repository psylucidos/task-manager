import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { TaskManagerUser } from '../../users/user.entity';
import { Event } from '../event.entity';

@Entity()
export class EventExcuse {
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
  eventId: number;

  @ManyToOne(() => Event, { onDelete: 'CASCADE' })
  event: Event;
}