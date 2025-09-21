import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationError as ExpressValidatorError } from 'express-validator';
import { ValidationError } from '../utils/errors';

type FieldValidationError = {
  msg: string;
  param: string;
  location?: string;
  value?: any;
};

export const validateRequest = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorMessages: Record<string, string[]> = {};
    
    errors.array().forEach((error: unknown) => {
      // Safely handle the error object
      const fieldError = error as FieldValidationError;
      const param = 'param' in fieldError ? fieldError.param : '_error';
      const message = 'msg' in fieldError ? fieldError.msg : 'Validation failed';
      
      if (!errorMessages[param]) {
        errorMessages[param] = [];
      }
      errorMessages[param].push(message);
    });
    
    throw new ValidationError(errorMessages);
  }
  
  next();
};
