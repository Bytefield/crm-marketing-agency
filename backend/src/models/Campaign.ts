import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { Client } from './Client';
import { Lead } from './Lead';
import { AuditLog } from './AuditLog';

export enum CampaignStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum CampaignType {
  EMAIL = 'email',
  SOCIAL_MEDIA = 'social_media',
  SEARCH_ENGINE = 'search_engine',
  DISPLAY_ADS = 'display_ads',
  CONTENT_MARKETING = 'content_marketing',
  OTHER = 'other'
}

@Entity('campaigns')
export class Campaign {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  clientId: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: CampaignType,
    default: CampaignType.OTHER
  })
  type: CampaignType;

  @Column({
    type: 'enum',
    enum: CampaignStatus,
    default: CampaignStatus.DRAFT
  })
  status: CampaignStatus;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  budget: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  spent: number;

  @Column({ type: 'date', nullable: true })
  startDate: Date;

  @Column({ type: 'date', nullable: true })
  endDate: Date;

  @Column({ type: 'jsonb', nullable: true })
  targetAudience: {
    locations?: string[];
    ageRange?: {
      min: number;
      max: number;
    };
    interests?: string[];
    devices?: string[];
    customAudiences?: string[];
  };

  @Column({ type: 'jsonb', nullable: true })
  metrics: {
    impressions?: number;
    clicks?: number;
    conversions?: number;
    ctr?: number;
    cpc?: number;
    cpa?: number;
    roas?: number;
  };

  @Column({ type: 'jsonb', nullable: true })
  tracking: {
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    utmTerm?: string;
    utmContent?: string;
  };

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @ManyToOne(() => Client, client => client.campaigns, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'clientId' })
  client: Client;

  @OneToMany(() => Lead, lead => lead.campaign)
  leads: Lead[];

  @OneToMany(() => AuditLog, log => log.campaign)
  auditLogs: AuditLog[];

  // Helper methods
  calculateROI(revenue: number): number {
    if (this.spent === 0) return 0;
    return ((revenue - this.spent) / this.spent) * 100;
  }

  getRemainingBudget(): number {
    return this.budget - this.spent;
  }

  getProgress(): number {
    if (!this.startDate || !this.endDate) return 0;
    
    const now = new Date();
    const totalDuration = this.endDate.getTime() - this.startDate.getTime();
    const elapsed = now.getTime() - this.startDate.getTime();
    
    return Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));
  }
}
