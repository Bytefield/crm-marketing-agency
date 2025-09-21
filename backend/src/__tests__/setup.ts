import { createConnection, getConnection } from 'typeorm';
import { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';

// Mock database connection for testing
const testConnection: PostgresConnectionOptions = {
  type: 'postgres',
  host: process.env.TEST_DB_HOST || 'localhost',
  port: parseInt(process.env.TEST_DB_PORT || '5432', 10),
  username: process.env.TEST_DB_USER || 'postgres',
  password: process.env.TEST_DB_PASSWORD || 'postgres',
  database: process.env.TEST_DB_NAME || 'crm_marketing_agency_test',
  synchronize: true,
  dropSchema: true, // Drops the schema each time connection is being established in test environment.
  entities: ['src/models/**/*.ts'],
  migrations: ['src/migrations/**/*.ts'],
  subscribers: ['src/subscribers/**/*.ts'],
  cli: {
    entitiesDir: 'src/models',
    migrationsDir: 'src/migrations',
    subscribersDir: 'src/subscribers',
  },
};

// Set up the test environment
beforeAll(async () => {
  await createConnection(testConnection as any);
});

// Clean up the test environment
afterAll(async () => {
  const connection = getConnection();
  await connection.dropDatabase();
  await connection.close();
});
