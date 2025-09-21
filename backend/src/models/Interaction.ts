import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Lead } from './Lead';
import { User } from './User';

export enum InteractionType {
  EMAIL = 'email',
  PHONE_CALL = 'phone_call',
  MEETING = 'meeting',
  NOTE = 'note',
  TASK = 'task',
  PROPOSAL = 'proposal',
  FOLLOW_UP = 'follow_up',
  OTHER = 'other'
}

export enum InteractionDirection {
  INBOUND = 'inbound',
  OUTBOUND = 'outbound',
  INTERNAL = 'internal'
}

@Entity('interactions')
@Index(['leadId', 'createdAt'])
export class Interaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  leadId: string;

  @Column({ type: 'uuid', nullable: true })
  userId: string | null;

  @Column({
    type: 'enum',
    enum: InteractionType,
    default: InteractionType.OTHER
  })
  type: InteractionType;

  @Column({
    type: 'enum',
    enum: InteractionDirection,
    default: InteractionDirection.INTERNAL
  })
  direction: InteractionDirection;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'jsonb', nullable: true })
  details: {
    duration?: number; // in minutes
    emailData?: {
      subject?: string;
      from?: string;
      to?: string[];
      cc?: string[];
      bcc?: string[];
      body?: string;
      attachments?: Array<{
        filename: string;
        size: number;
        type: string;
        url: string;
      }>;
    };
    callData?: {
      fromNumber?: string;
      toNumber?: string;
      recordingUrl?: string;
      duration?: number; // in seconds
    };
    meetingData?: {
      startTime?: Date;
      endTime?: Date;
      location?: string;
      attendees?: string[];
      onlineMeetingUrl?: string;
    };
    taskData?: {
      dueDate?: Date;
      completed?: boolean;
      completedAt?: Date;
      priority?: 'low' | 'medium' | 'high';
    };
  } | null;

  @CreateDateColumn()
  @Index()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  scheduledAt: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date | null;

  @Column({ type: 'boolean', default: false })
  isImportant: boolean;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  // Relations
  @ManyToOne(() => Lead, lead => lead.interactions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'leadId' })
  lead: Lead;

  @ManyToOne(() => User, user => user.interactions, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'userId' })
  user: User | null;

  // Helper methods
  isScheduled(): boolean {
    return !!this.scheduledAt && !this.completedAt;
  }

  isCompleted(): boolean {
    return !!this.completedAt;
  }

  getInteractionDuration(): number | null {
    if (this.type === InteractionType.PHONE_CALL && this.details?.callData?.duration) {
      return this.details.callData.duration;
    }
    if (this.type === InteractionType.MEETING && this.details?.meetingData?.startTime && this.details?.meetingData?.endTime) {
      return (new Date(this.details.meetingData.endTime).getTime() - 
              new Date(this.details.meetingData.startTime).getTime()) / 1000; // in seconds
    }
    return null;
  }
}
