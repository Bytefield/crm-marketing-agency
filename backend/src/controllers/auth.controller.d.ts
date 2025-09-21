import { Request, Response, NextFunction } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    clientId?: string;
  };
}

export interface RegisterRequest extends Request {
  body: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    companyName: string;
  };
}

export interface LoginRequest extends Request {
  body: {
    email: string;
    password: string;
  };
}

export interface RefreshTokenRequest extends Request {
  body: {
    refreshToken: string;
  };
}

export interface ForgotPasswordRequest extends Request {
  body: {
    email: string;
  };
}

export interface ResetPasswordRequest extends Request {
  params: {
    token: string;
  };
  body: {
    password: string;
    confirmPassword: string;
  };
}

export interface UpdateMeRequest extends AuthenticatedRequest {
  body: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    avatar?: string;
  };
}

export interface UpdatePasswordRequest extends AuthenticatedRequest {
  body: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  };
}

export interface GetUserByIdRequest extends AuthenticatedRequest {
  params: {
    id: string;
  };
}

export interface UpdateUserRequest extends GetUserByIdRequest {
  body: {
    firstName?: string;
    lastName?: string;
    email?: string;
    role?: string;
    isActive?: boolean;
  };
}

export type DeleteUserRequest = GetUserByIdRequest;

export declare const register: (req: RegisterRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const login: (req: LoginRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const refreshToken: (req: RefreshTokenRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const forgotPassword: (req: ForgotPasswordRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const resetPassword: (req: ResetPasswordRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const getMe: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const logout: (req: AuthenticatedRequest, res: Response) => Promise<void>;
export declare const updateMe: (req: UpdateMeRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const updatePassword: (req: UpdatePasswordRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const getAllUsers: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const getUserById: (req: GetUserByIdRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const updateUser: (req: UpdateUserRequest, res: Response, next: NextFunction) => Promise<void>;
export declare const deleteUser: (req: DeleteUserRequest, res: Response, next: NextFunction) => Promise<void>;
