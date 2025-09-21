import { DataSource } from 'typeorm';
import config from './env';
import { User } from '../models/User';
import { Client } from '../models/Client';
import { Campaign } from '../models/Campaign';
import { Lead } from '../models/Lead';
import { Interaction } from '../models/Interaction';
import { UserDashboardPreference } from '../models/UserDashboardPreference';
import { DataDeletionRequest } from '../models/DataDeletionRequest';
import { AuditLog } from '../models/AuditLog';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: config.db.host,
  port: config.db.port,
  username: config.db.username,
  password: config.db.password,
  database: config.db.database,
  synchronize: config.db.synchronize,
  logging: config.db.logging,
  entities: [
    User,
    Client,
    Campaign,
    Lead,
    Interaction,
    UserDashboardPreference,
    DataDeletionRequest,
    AuditLog
  ],
  migrations: ['src/migrations/**/*.ts'],
  subscribers: ['src/subscribers/**/*.ts'],
});

export const initializeDatabase = async () => {
  try {
    await AppDataSource.initialize();
    console.log('Database connection has been established successfully.');
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    process.exit(1);
  }
};
