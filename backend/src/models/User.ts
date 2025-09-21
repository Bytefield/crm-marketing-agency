import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToOne, OneToMany, BeforeInsert, BeforeUpdate, JoinColumn } from 'typeorm';
import { Client, UserDashboardPreference, DataDeletionRequest, AuditLog } from './';
import bcrypt from 'bcryptjs';
import config from '../config/env';

export enum UserRole {
  ADMIN = 'admin',
  CLIENT = 'client',
  AGENT = 'agent'
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true, nullable: true })
  email?: string | null;

  @Column({ nullable: true })
  passwordHash?: string | null;

  @Column({ nullable: true })
  googleId?: string | null;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.CLIENT,
    nullable: false
  })
  role!: UserRole;

  @Column({ nullable: true })
  firstName?: string | null;

  @Column({ nullable: true })
  lastName?: string | null;

  @Column({ default: true })
  isActive: boolean = true;

  @Column({ nullable: true })
  lastLogin?: Date | null;

  @Column({ default: false })
  emailVerified: boolean = false;

  @Column({ nullable: true })
  emailVerificationToken?: string | null;

  @Column({ nullable: true })
  resetPasswordToken?: string | null;

  @Column({ nullable: true })
  resetPasswordExpires?: Date | null;

  @Column({ nullable: true })
  password?: string; // For backward compatibility

  @Column({ default: false })
  isEmailVerified: boolean = false;

  @Column({ nullable: true })
  emailVerificationExpires?: Date | null;

  @Column({ nullable: true })
  passwordResetToken?: string | null;

  @Column({ nullable: true })
  passwordResetExpires?: Date | null;

  @Column({ nullable: true })
  refreshToken?: string | null;

  @Column({ type: 'jsonb', nullable: true })
  consent?: {
    privacyPolicy: {
      version: string;
      accepted: boolean;
      acceptedAt: Date;
    };
    termsAndConditions: {
      version: string;
      accepted: boolean;
      acceptedAt: Date;
    };
    marketingEmails: boolean;
  };

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  // Relations
  @OneToOne(() => Client, client => client.user, { nullable: true })
  client?: Client | null;

  @OneToOne(() => UserDashboardPreference, preference => preference.user, { cascade: true, nullable: true })
  dashboardPreferences?: UserDashboardPreference | null;

  @OneToMany(() => DataDeletionRequest, request => request.user)
  dataDeletionRequests!: DataDeletionRequest[];

  @OneToMany(() => AuditLog, log => log.user)
  auditLogs!: AuditLog[];

  // Methods
  async setPassword(password: string): Promise<void> {
    this.passwordHash = await bcrypt.hash(password, 10);
  }

  async validatePassword(password: string): Promise<boolean> {
    if (!this.passwordHash) return false;
    return bcrypt.compare(password, this.passwordHash);
  }

  toJSON() {
    const { passwordHash, ...user } = this;
    return user;
  }

  // Hooks
  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword() {
    if (this.passwordHash && this.passwordHash.length < 60) {
      this.passwordHash = await bcrypt.hash(this.passwordHash, 10);
    }
  }

  // Static methods
  static createDefaultDashboardPreferences(userId: string): Partial<UserDashboardPreference> {
    return {
      userId,
      layoutConfig: {
        default: [
          { i: 'leadStats', x: 0, y: 0, w: 4, h: 3 },
          { i: 'recentLeads', x: 4, y: 0, w: 8, h: 6 },
          { i: 'campaignPerformance', x: 0, y: 3, w: 6, h: 6 },
          { i: 'activityFeed', x: 6, y: 6, w: 6, h: 6 },
        ],
        sm: [
          { i: 'leadStats', x: 0, y: 0, w: 2, h: 3 },
          { i: 'recentLeads', x: 0, y: 3, w: 2, h: 6 },
          { i: 'campaignPerformance', x: 0, y: 9, w: 2, h: 6 },
          { i: 'activityFeed', x: 0, y: 15, w: 2, h: 6 },
        ],
      },
      visibleWidgets: ['leadStats', 'recentLeads', 'campaignPerformance', 'activityFeed'],
    };
  }
}
