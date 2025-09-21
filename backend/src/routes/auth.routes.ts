import { Router, Request, Response, NextFunction, RequestHandler, RequestParamHandler, ErrorRequestHandler } from 'express';
import * as authController from '../controllers/auth.controller';
import { 
  registerValidation, 
  loginValidation, 
  refreshTokenValidation, 
  forgotPasswordValidation, 
  resetPasswordValidation,
  updatePasswordValidation,
  updateMeValidation
} from '../validations/auth.validation';
import { validateRequest, authenticateJWT } from '../middlewares';

import { User } from '../models';

export interface AuthenticatedRequest extends Request {
  user?: User;
  token?: any; // TokenPayload type if available
}

interface RegisterRequest extends Omit<Request, 'user'> {
  body: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    companyName: string;
  };
}

interface LoginRequest extends Omit<Request, 'user'> {
  body: {
    email: string;
    password: string;
  };
}

interface RefreshTokenRequest extends Omit<Request, 'user'> {
  body: {
    refreshToken: string;
  };
}

interface ForgotPasswordRequest extends Omit<Request, 'user'> {
  body: {
    email: string;
  };
}

interface ResetPasswordRequest extends Omit<Request, 'user'> {
  params: {
    token: string;
  };
  body: {
    password: string;
    confirmPassword: string;
  };
}

interface UpdateMeRequest extends AuthenticatedRequest {
  body: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    avatar?: string;
  };
}

interface UpdatePasswordRequest extends AuthenticatedRequest {
  body: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  };
}

interface GetUserByIdRequest extends AuthenticatedRequest {
  params: {
    id: string;
  };
}

interface UpdateUserRequest extends GetUserByIdRequest {
  body: {
    firstName?: string;
    lastName?: string;
    email?: string;
    role?: string;
    isActive?: boolean;
  };
}

type DeleteUserRequest = GetUserByIdRequest;

type AsyncRequestHandler = (req: Request, res: Response, next: NextFunction) => Promise<any>;
type AsyncRequestHandlerWithAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<any>;

const router = Router();

// Helper function to wrap async route handlers with proper typing
function asyncHandler<T extends AuthenticatedRequest>(
  handler: (req: T, res: Response, next: NextFunction) => Promise<any>
): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    return Promise.resolve(handler(req as unknown as T, res, next)).catch(next);
  };
}

// Helper function for routes that don't have a next function
function asyncHandlerNoNext<T extends AuthenticatedRequest>(
  handler: (req: T, res: Response, next?: NextFunction) => Promise<any>
): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    return Promise.resolve(handler(req as unknown as T, res, next)).catch(next);
  };
}

// Public routes
router.post(
  '/register',
  registerValidation,
  validateRequest,
  asyncHandler<RegisterRequest>(authController.register)
);

router.post(
  '/login',
  loginValidation,
  validateRequest,
  asyncHandler<LoginRequest>(authController.login)
);

router.post(
  '/refresh-token',
  refreshTokenValidation,
  validateRequest,
  asyncHandler<RefreshTokenRequest>(authController.refreshToken)
);

router.post(
  '/forgot-password',
  forgotPasswordValidation,
  validateRequest,
  asyncHandler<ForgotPasswordRequest>(authController.forgotPassword)
);

// Special handler for reset password to properly type the params
router.patch(
  '/reset-password/:token',
  resetPasswordValidation,
  validateRequest,
  (req: Request, res: Response, next: NextFunction) => {
    const resetReq = req as unknown as ResetPasswordRequest;
    return authController.resetPassword(resetReq, res, next);
  }
);

// Protected routes (require authentication)
const protectedRouter = Router();
protectedRouter.use(authenticateJWT as unknown as RequestHandler);

// User routes
protectedRouter.get(
  '/me',
  asyncHandler(authController.getMe)
);

protectedRouter.post(
  '/logout',
  asyncHandlerNoNext(authController.logout)
);

protectedRouter.patch(
  '/update-me',
  updateMeValidation,
  validateRequest,
  asyncHandler(authController.updateMe)
);

protectedRouter.patch(
  '/update-password',
  updatePasswordValidation,
  validateRequest,
  asyncHandler(authController.updatePassword)
);

// Admin routes
const adminRouter = Router();
adminRouter.use((req: Request, res: Response, next: NextFunction) => {
  const reqWithUser = req as AuthenticatedRequest;
  if (reqWithUser.user?.role !== 'admin') {
    return res.status(403).json({
      status: 'error',
      message: 'You do not have permission to perform this action',
    });
  }
  next();
});

// Admin user management routes
adminRouter.get(
  '/users',
  asyncHandler(authController.getAllUsers)
);

adminRouter.get(
  '/users/:id',
  asyncHandler(authController.getUserById)
);

adminRouter.patch(
  '/users/:id',
  asyncHandler(authController.updateUser)
);

adminRouter.delete(
  '/users/:id',
  asyncHandler(authController.deleteUser)
);

// Mount routers
router.use(protectedRouter);
router.use('/admin', adminRouter);

export default router;
