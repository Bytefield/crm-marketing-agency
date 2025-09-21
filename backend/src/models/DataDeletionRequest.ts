import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from './User';

export enum DataDeletionStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
  FAILED = 'failed'
}

export enum DeletionScope {
  ACCOUNT_ONLY = 'account_only',
  ALL_PERSONAL_DATA = 'all_personal_data',
  FULL_ERASURE = 'full_erasure'
}

@Entity('data_deletion_requests')
@Index(['userId', 'status'])
export class DataDeletionRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({
    type: 'enum',
    enum: DataDeletionStatus,
    default: DataDeletionStatus.PENDING
  })
  status: DataDeletionStatus;

  @Column({
    type: 'enum',
    enum: DeletionScope,
    default: DeletionScope.ACCOUNT_ONLY
  })
  scope: DeletionScope;

  @Column({ type: 'text', nullable: true })
  reason: string | null;

  @Column({ type: 'jsonb', nullable: true })
  dataSnapshot: any;

  @Column({ type: 'jsonb', nullable: true })
  processedData: {
    tablesAffected: string[];
    recordsDeleted: number;
    anonymizedFields: Record<string, number>;
  } | null;

  @Column({ type: 'text', nullable: true })
  rejectionReason: string | null;

  @Column({ type: 'uuid', nullable: true })
  processedById: string | null;

  @Column({ type: 'timestamp', nullable: true })
  processedAt: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  scheduledFor: Date | null;

  @Column({ type: 'boolean', default: false })
  isPriority: boolean;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  @Index()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @ManyToOne(() => User, user => user.dataDeletionRequests, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'processedById' })
  processedBy: User | null;

  // Helper methods
  isProcessed(): boolean {
    return [
      DataDeletionStatus.COMPLETED,
      DataDeletionStatus.REJECTED,
      DataDeletionStatus.FAILED
    ].includes(this.status);
  }

  canBeProcessed(): boolean {
    return this.status === DataDeletionStatus.PENDING && 
           (!this.scheduledFor || new Date() >= this.scheduledFor);
  }

  getDaysSinceRequest(): number {
    const diffTime = Math.abs(Date.now() - this.createdAt.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  // Static methods
  static getDeletionScopes(): Array<{ id: DeletionScope; label: string; description: string }> {
    return [
      {
        id: DeletionScope.ACCOUNT_ONLY,
        label: 'Account Deletion Only',
        description: 'Deletes only the user account but keeps anonymized activity data for analytics.'
      },
      {
        id: DeletionScope.ALL_PERSONAL_DATA,
        label: 'All Personal Data',
        description: 'Deletes all personally identifiable information but keeps anonymized activity data.'
      },
      {
        id: DeletionScope.FULL_ERASURE,
        label: 'Full Erasure',
        description: 'Completely removes all data associated with the user, including activity logs.'
      }
    ];
  }
}
