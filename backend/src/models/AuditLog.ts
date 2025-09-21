import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from './User';
import { Client } from './Client';
import { Campaign } from './Campaign';
import { Lead } from './Lead';

export enum AuditAction {
  // User actions
  USER_LOGIN = 'user_login',
  USER_LOGOUT = 'user_logout',
  USER_PASSWORD_CHANGE = 'user_password_change',
  USER_PROFILE_UPDATE = 'user_profile_update',
  USER_CREATED = 'user_created',
  USER_UPDATED = 'user_updated',
  USER_DELETED = 'user_deleted',
  
  // Client actions
  CLIENT_CREATED = 'client_created',
  CLIENT_UPDATED = 'client_updated',
  CLIENT_DELETED = 'client_deleted',
  
  // Campaign actions
  CAMPAIGN_CREATED = 'campaign_created',
  CAMPAIGN_UPDATED = 'campaign_updated',
  CAMPAIGN_DELETED = 'campaign_deleted',
  CAMPAIGN_STATUS_CHANGED = 'campaign_status_changed',
  
  // Lead actions
  LEAD_CREATED = 'lead_created',
  LEAD_UPDATED = 'lead_updated',
  LEAD_DELETED = 'lead_deleted',
  LEAD_STATUS_CHANGED = 'lead_status_changed',
  
  // Interaction actions
  INTERACTION_CREATED = 'interaction_created',
  INTERACTION_UPDATED = 'interaction_updated',
  INTERACTION_DELETED = 'interaction_deleted',
  
  // Data privacy actions
  DATA_EXPORT_REQUESTED = 'data_export_requested',
  DATA_DELETION_REQUESTED = 'deletion_requested',
  DATA_DELETION_COMPLETED = 'deletion_completed',
  DATA_DELETION_REJECTED = 'deletion_rejected',
  
  // System actions
  CONFIGURATION_CHANGED = 'configuration_changed',
  PERMISSIONS_UPDATED = 'permissions_updated',
  
  // Security events
  LOGIN_FAILED = 'login_failed',
  PASSWORD_RESET_REQUESTED = 'password_reset_requested',
  PASSWORD_RESET_COMPLETED = 'password_reset_completed',
  SUSPICIOUS_ACTIVITY = 'suspicious_activity',
  
  // Other
  OTHER = 'other'
}

export enum AuditEntityType {
  USER = 'user',
  CLIENT = 'client',
  CAMPAIGN = 'campaign',
  LEAD = 'lead',
  INTERACTION = 'interaction',
  SYSTEM = 'system',
  OTHER = 'other'
}

@Entity('audit_logs')
@Index(['action', 'createdAt'])
@Index(['entityType', 'entityId'])
@Index(['userId', 'createdAt'])
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: AuditAction,
    nullable: false
  })
  action: AuditAction;

  @Column({
    type: 'enum',
    enum: AuditEntityType,
    nullable: false
  })
  entityType: AuditEntityType;

  @Column({ type: 'uuid', nullable: true })
  entityId: string | null;

  @Column({ type: 'uuid', nullable: true })
  userId: string | null;

  @Column({ type: 'uuid', nullable: true })
  clientId: string | null;

  @Column({ type: 'uuid', nullable: true })
  campaignId: string | null;

  @Column({ type: 'uuid', nullable: true })
  leadId: string | null;

  @Column({ type: 'jsonb', nullable: true })
  oldValues: Record<string, any> | null;

  @Column({ type: 'jsonb', nullable: true })
  newValues: Record<string, any> | null;

  @Column({ type: 'varchar', length: 45, nullable: true })
  ipAddress: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  userAgent: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  location: string | null;

  @Column({ type: 'text', nullable: true })
  details: string | null;

  @CreateDateColumn()
  @Index()
  createdAt: Date;

  // Relations
  @ManyToOne(() => User, user => user.auditLogs, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'userId' })
  user: User | null;

  @ManyToOne(() => Client, client => client.auditLogs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'clientId' })
  client: Client | null;

  @ManyToOne(() => Campaign, campaign => campaign.auditLogs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'campaignId' })
  campaign: Campaign | null;

  @ManyToOne(() => Lead, lead => lead.auditLogs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'leadId' })
  lead: Lead | null;

  // Helper methods
  static createForUser(
    action: AuditAction,
    user: { id: string } | null,
    entityType: AuditEntityType,
    entityId: string | null = null,
    oldValues: Record<string, any> | null = null,
    newValues: Record<string, any> | null = null,
    details: string | null = null,
    request: any = null
  ): Partial<AuditLog> {
    return {
      action,
      entityType,
      entityId,
      userId: user?.id || null,
      oldValues,
      newValues,
      details,
      ipAddress: request?.ip || null,
      userAgent: request?.get('user-agent') || null,
      location: null, // Can be populated with geolocation data
    };
  }

  // Static factory methods for common actions
  static userLogin(user: { id: string }, request: any): Partial<AuditLog> {
    return AuditLog.createForUser(
      AuditAction.USER_LOGIN,
      user,
      AuditEntityType.USER,
      user.id,
      null,
      { lastLogin: new Date() },
      'User logged in',
      request
    );
  }

  static userLogout(user: { id: string }, request: any): Partial<AuditLog> {
    return AuditLog.createForUser(
      AuditAction.USER_LOGOUT,
      user,
      AuditEntityType.USER,
      user.id,
      null,
      null,
      'User logged out',
      request
    );
  }

  static entityCreated(
    user: { id: string } | null,
    entityType: AuditEntityType,
    entityId: string,
    newValues: Record<string, any>,
    request?: any
  ): Partial<AuditLog> {
    const actionMap = {
      [AuditEntityType.USER]: AuditAction.USER_CREATED,
      [AuditEntityType.CLIENT]: AuditAction.CLIENT_CREATED,
      [AuditEntityType.CAMPAIGN]: AuditAction.CAMPAIGN_CREATED,
      [AuditEntityType.LEAD]: AuditAction.LEAD_CREATED,
      [AuditEntityType.INTERACTION]: AuditAction.INTERACTION_CREATED,
    };

    return AuditLog.createForUser(
      actionMap[entityType] || AuditAction.OTHER,
      user,
      entityType,
      entityId,
      null,
      newValues,
      `${entityType.charAt(0).toUpperCase() + entityType.slice(1)} created`,
      request
    );
  }
}
