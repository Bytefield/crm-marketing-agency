import 'reflect-metadata';
import { EntityOptions } from 'typeorm';

declare module 'typeorm' {
  // This extends the Entity decorator to include the options parameter
  export function Entity(options?: EntityOptions): ClassDecorator;
  
  // Add other type declarations as needed
  export function PrimaryGeneratedColumn(options?: any): PropertyDecorator;
  export function Column(options?: any): PropertyDecorator;
  export function CreateDateColumn(options?: any): PropertyDecorator;
  export function UpdateDateColumn(options?: any): PropertyDecorator;
  export function ManyToOne(typeFunction: (type?: any) => Function, options?: any): PropertyDecorator;
  export function OneToMany(typeFunction: (type?: any) => Function, inverseSide: string | ((object: any) => any), options?: any): PropertyDecorator;
  export function OneToOne(typeFunction: (type?: any) => Function, options?: any): PropertyDecorator;
  export function JoinColumn(options?: any): PropertyDecorator;
  export function BeforeInsert(): MethodDecorator;
  export function BeforeUpdate(): MethodDecorator;
  export function Index(name: string, options?: any): ClassDecorator & PropertyDecorator;
  export function Index(options?: any): ClassDecorator & PropertyDecorator;
  export function Unique(name: string, options?: any): ClassDecorator & PropertyDecorator;
  export function Unique(options?: any): ClassDecorator & PropertyDecorator;
}

// Add global type declarations
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NODE_ENV: 'development' | 'production' | 'test';
      PORT: string;
      DB_HOST: string;
      DB_PORT: string;
      DB_USERNAME: string;
      DB_PASSWORD: string;
      DB_NAME: string;
      DB_LOGGING: string;
      DB_SYNC: string;
      JWT_SECRET: string;
      JWT_EXPIRES_IN: string;
      JWT_REFRESH_SECRET: string;
      JWT_REFRESH_EXPIRES_IN: string;
      GOOGLE_CLIENT_ID: string;
      GOOGLE_CLIENT_SECRET: string;
      GOOGLE_CALLBACK_URL: string;
      SESSION_SECRET: string;
      FRONTEND_URL: string;
      API_URL: string;
    }
  }
}
