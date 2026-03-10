import { Entity, Column, OneToOne, JoinColumn, OneToMany, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { Booking } from '../../bookings/entities/booking.entity';
import { QueueEntry } from '../../queue/entities/queue-entry.entity';

@Entity('barbers')
export class Barber extends BaseEntity {
  @Column({ name: 'user_id' })
  @Index('idx_barber_user_id')
  userId: string;

  @OneToOne(() => User, (user) => user.barber)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'text', array: true, default: '{}' })
  specialties: string[];

  @Column({ name: 'working_hours', type: 'jsonb', default: {} })
  workingHours: Record<string, { open: string; close: string; isClosed: boolean }>;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @OneToMany(() => Booking, (booking) => booking.barber)
  bookings: Booking[];

  @OneToMany(() => QueueEntry, (queue) => queue.barber)
  queueEntries: QueueEntry[];
}