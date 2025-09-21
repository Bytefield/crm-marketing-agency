import { Request, Response, NextFunction } from 'express';
import { validateRequest } from '../validate-request';
import { ValidationError } from '../../utils/errors';

// Mock the express-validator module
jest.mock('express-validator', () => ({
    validationResult: jest.fn(),
}));

// Import the mocked function
import { validationResult } from 'express-validator';

// Get the mocked function
const mockValidationResult = validationResult as jest.MockedFunction<typeof validationResult>;

// Create a simple mock result that matches what our middleware needs
const createMockResult = (errors: any[] = []) => ({
    isEmpty: () => errors.length === 0,
    array: () => errors,
    // We'll use type assertion to bypass the type checking for the mock
} as any); // Using 'any' here to simplify the mock implementation

describe('validateRequest Middleware', () => {
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let nextFunction: NextFunction;
    let mockJson: jest.Mock;
    let mockStatus: jest.Mock;

    beforeEach(() => {
        mockJson = jest.fn();
        mockStatus = jest.fn().mockReturnValue({ json: mockJson });

        mockRequest = {};
        mockResponse = {
            status: mockStatus,
        };
        nextFunction = jest.fn();

        // Clear all mocks before each test
        jest.clearAllMocks();
    });

    it('should call next() when there are no validation errors', () => {
        // Mock validationResult to return no errors
        mockValidationResult.mockReturnValueOnce(createMockResult([]));

        validateRequest(mockRequest as Request, mockResponse as Response, nextFunction);

        expect(nextFunction).toHaveBeenCalled();
        expect(mockStatus).not.toHaveBeenCalled();
        expect(mockJson).not.toHaveBeenCalled();
    });

    it('should throw ValidationError with error messages when there are validation errors', () => {
        // Mock validationResult to return errors
        const mockErrors = [
            { param: 'email', msg: 'Invalid email format' },
            { param: 'password', msg: 'Password must be at least 6 characters' },
        ];
        mockValidationResult.mockReturnValueOnce(createMockResult(mockErrors));

        // Create a mock for the error handling
        const errorHandler = jest.fn();

        try {
            validateRequest(mockRequest as Request, mockResponse as Response, nextFunction);
        } catch (error) {
            errorHandler(error);
        }

        expect(errorHandler).toHaveBeenCalled();
        const error = errorHandler.mock.calls[0][0];
        expect(error).toBeInstanceOf(ValidationError);
        expect(error.errors).toEqual({
            email: ['Invalid email format'],
            password: ['Password must be at least 6 characters'],
        });
        expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should handle errors with missing param property', () => {
        // Mock validationResult to return an error with missing param
        const mockErrors = [
            { msg: 'Some error without param' },
        ];
        mockValidationResult.mockReturnValueOnce(createMockResult(mockErrors));

        // Create a mock for the error handling
        const errorHandler = jest.fn();

        try {
            validateRequest(mockRequest as Request, mockResponse as Response, nextFunction);
        } catch (error) {
            errorHandler(error);
        }

        expect(errorHandler).toHaveBeenCalled();
        const error = errorHandler.mock.calls[0][0];
        expect(error).toBeInstanceOf(ValidationError);
        expect(error.errors).toEqual({
            _error: ['Some error without param'],
        });
    });
});
