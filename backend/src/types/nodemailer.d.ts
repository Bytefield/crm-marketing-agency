declare module 'nodemailer';

interface TestAccount {
  user: string;
  pass: string;
  smtp: {
    host: string;
    port: number;
    secure: boolean;
  };
  web: string;
}

declare module 'nodemailer' {
  export function createTransport(transport: any, defaults?: any): any;
  export function createTestAccount(callback?: (err: Error | null, account: TestAccount) => void): Promise<TestAccount>;
  export function getTestMessageUrl(info: any): string | false;
}
