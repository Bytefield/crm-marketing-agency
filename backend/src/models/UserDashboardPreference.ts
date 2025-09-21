import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToOne, JoinColumn } from 'typeorm';
import { User } from './User';

interface WidgetConfig {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  maxW?: number;
  minH?: number;
  maxH?: number;
  static?: boolean;
  isDraggable?: boolean;
  isResizable?: boolean;
}

interface LayoutConfig {
  lg?: WidgetConfig[];
  md?: WidgetConfig[];
  sm?: WidgetConfig[];
  xs?: WidgetConfig[];
  xxs?: WidgetConfig[];
  default?: WidgetConfig[];
}

@Entity('user_dashboard_preferences')
export class UserDashboardPreference {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', unique: true })
  userId: string;

  @Column({ type: 'jsonb', default: {} })
  layoutConfig: LayoutConfig;

  @Column({ type: 'jsonb', default: [] })
  visibleWidgets: string[];

  @Column({ type: 'jsonb', default: {} })
  widgetSettings: Record<string, any>;

  @Column({ type: 'jsonb', default: {} })
  widgetOrder: Record<string, number>;

  @Column({ type: 'jsonb', default: {} })
  widgetSizes: Record<string, { w: number; h: number }>;

  @Column({ type: 'varchar', default: 'default' })
  activeView: string;

  @Column({ type: 'jsonb', default: {} })
  viewSettings: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @OneToOne(() => User, user => user.dashboardPreferences, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  // Helper methods
  getWidgetLayout(screenSize: keyof LayoutConfig = 'default'): WidgetConfig[] {
    return this.layoutConfig[screenSize] || this.layoutConfig.default || [];
  }

  updateWidgetLayout(screenSize: keyof LayoutConfig, layout: WidgetConfig[]): void {
    this.layoutConfig = {
      ...this.layoutConfig,
      [screenSize]: layout
    };
  }

  isWidgetVisible(widgetId: string): boolean {
    return this.visibleWidgets.includes(widgetId);
  }

  toggleWidgetVisibility(widgetId: string, visible: boolean): void {
    if (visible && !this.visibleWidgets.includes(widgetId)) {
      this.visibleWidgets.push(widgetId);
    } else if (!visible) {
      this.visibleWidgets = this.visibleWidgets.filter(id => id !== widgetId);
    }
  }

  getWidgetSettings<T = any>(widgetId: string): T | null {
    return this.widgetSettings[widgetId] || null;
  }

  updateWidgetSettings(widgetId: string, settings: any): void {
    this.widgetSettings = {
      ...this.widgetSettings,
      [widgetId]: settings
    };
  }

  // Static methods for default configurations
  static getDefaultLayout(): LayoutConfig {
    return {
      default: [
        { i: 'leadStats', x: 0, y: 0, w: 4, h: 3, minW: 3, maxW: 6, minH: 2 },
        { i: 'recentLeads', x: 4, y: 0, w: 8, h: 6, minW: 6, minH: 4 },
        { i: 'campaignPerformance', x: 0, y: 3, w: 6, h: 6, minW: 4, minH: 4 },
        { i: 'activityFeed', x: 6, y: 6, w: 6, h: 6, minW: 4, minH: 4 },
      ],
      lg: [
        { i: 'leadStats', x: 0, y: 0, w: 3, h: 3 },
        { i: 'recentLeads', x: 3, y: 0, w: 6, h: 6 },
        { i: 'campaignPerformance', x: 9, y: 0, w: 3, h: 6 },
        { i: 'activityFeed', x: 0, y: 3, w: 12, h: 6 },
      ],
      md: [
        { i: 'leadStats', x: 0, y: 0, w: 6, h: 3 },
        { i: 'recentLeads', x: 6, y: 0, w: 6, h: 6 },
        { i: 'campaignPerformance', x: 0, y: 3, w: 6, h: 6 },
        { i: 'activityFeed', x: 0, y: 9, w: 6, h: 6 },
      ],
      sm: [
        { i: 'leadStats', x: 0, y: 0, w: 6, h: 3 },
        { i: 'recentLeads', x: 0, y: 3, w: 6, h: 6 },
        { i: 'campaignPerformance', x: 0, y: 9, w: 6, h: 6 },
        { i: 'activityFeed', x: 0, y: 15, w: 6, h: 6 },
      ],
      xs: [
        { i: 'leadStats', x: 0, y: 0, w: 4, h: 3 },
        { i: 'recentLeads', x: 0, y: 3, w: 4, h: 6 },
        { i: 'campaignPerformance', x: 0, y: 9, w: 4, h: 6 },
        { i: 'activityFeed', x: 0, y: 15, w: 4, h: 6 },
      ],
      xxs: [
        { i: 'leadStats', x: 0, y: 0, w: 2, h: 3 },
        { i: 'recentLeads', x: 0, y: 3, w: 2, h: 6 },
        { i: 'campaignPerformance', x: 0, y: 9, w: 2, h: 6 },
        { i: 'activityFeed', x: 0, y: 15, w: 2, h: 6 },
      ]
    };
  }

  static getDefaultWidgets(): string[] {
    return ['leadStats', 'recentLeads', 'campaignPerformance', 'activityFeed'];
  }
}
