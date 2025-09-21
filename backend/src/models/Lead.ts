import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn, Index } from 'typeorm';
import { Campaign } from './Campaign';
import { Interaction } from './Interaction';
import { AuditLog } from './AuditLog';

export enum LeadStatus {
  NEW = 'new',
  CONTACTED = 'contacted',
  QUALIFIED = 'qualified',
  PROPOSAL_SENT = 'proposal_sent',
  NEGOTIATION = 'negotiation',
  CONVERTED = 'converted',
  UNQUALIFIED = 'unqualified',
  LOST = 'lost'
}

export enum LeadSource {
  WEBSITE = 'website',
  SOCIAL_MEDIA = 'social_media',
  EMAIL = 'email',
  REFERRAL = 'referral',
  PAID_AD = 'paid_ad',
  EVENT = 'event',
  COLD_CALL = 'cold_call',
  OTHER = 'other'
}

@Entity('leads')
@Index(['email', 'campaignId'], { unique: true })
export class Lead {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', nullable: true })
  campaignId: string | null;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column()
  @Index()
  email: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  company: string;

  @Column({ nullable: true })
  jobTitle: string;

  @Column({
    type: 'enum',
    enum: LeadStatus,
    default: LeadStatus.NEW
  })
  status: LeadStatus;

  @Column({
    type: 'enum',
    enum: LeadSource,
    nullable: true
  })
  source: LeadSource | null;

  @Column({ type: 'jsonb', nullable: true })
  customFields: Record<string, any>;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  estimatedValue: number | null;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  confidence: number | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'jsonb', nullable: true })
  consent: {
    privacyPolicy: {
      version: string;
      accepted: boolean;
      acceptedAt: Date;
    };
    marketingEmails: boolean;
    phoneConsent: boolean;
    smsConsent: boolean;
  };

  @Column({ type: 'jsonb', nullable: true })
  tracking: {
    ipAddress?: string;
    userAgent?: string;
    referrer?: string;
    landingPage?: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    utmTerm?: string;
    utmContent?: string;
    gclid?: string;
    fbclid?: string;
  };

  @CreateDateColumn()
  @Index()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastContactedAt: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  convertedAt: Date | null;

  // Relations
  @ManyToOne(() => Campaign, campaign => campaign.leads, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'campaignId' })
  campaign: Campaign | null;

  @OneToMany(() => Interaction, interaction => interaction.lead)
  interactions: Interaction[];

  @OneToMany(() => AuditLog, log => log.lead)
  auditLogs: AuditLog[];

  // Helper methods
  getFullName(): string {
    return `${this.firstName} ${this.lastName}`.trim();
  }

  isQualified(): boolean {
    return [
      LeadStatus.QUALIFIED,
      LeadStatus.PROPOSAL_SENT,
      LeadStatus.NEGOTIATION,
      LeadStatus.CONVERTED
    ].includes(this.status);
  }

  getDaysSinceCreated(): number {
    const diffTime = Math.abs(Date.now() - this.createdAt.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
}
