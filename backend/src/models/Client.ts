import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToOne, JoinColumn, OneToMany, Index } from 'typeorm';
import { User, Campaign, AuditLog } from './';

@Entity('clients')
export class Client {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  userId!: string;

  @Column()
  companyName!: string;

  @Column({ nullable: true })
  phone?: string | null;

  @Column({ nullable: true })
  address?: string | null;

  @Column({ nullable: true })
  city?: string | null;

  @Column({ nullable: true })
  state?: string | null;

  @Column({ nullable: true })
  postalCode?: string | null;

  @Column({ nullable: true })
  country?: string | null;

  @Column({ nullable: true })
  vatNumber?: string | null;

  @Column({ nullable: true })
  website?: string | null;

  @Column({ type: 'text', nullable: true })
  notes?: string | null;

  @Column({ type: 'jsonb', nullable: true })
  settings?: {
    invoicePrefix?: string;
    defaultCurrency?: string;
    paymentTerms?: number; // days
    taxRate?: number;
  } | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  // Relations
  @OneToOne(() => User, user => user.client, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @OneToMany(() => Campaign, campaign => campaign.client)
  campaigns!: Campaign[];

  @OneToMany(() => AuditLog, log => log.client)
  auditLogs!: AuditLog[];
}
