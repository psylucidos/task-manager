import { LoggerMiddleware } from './logger.middleware';
import { Request, Response, NextFunction } from 'express';

describe('LoggerMiddleware', () => {
  let middleware: LoggerMiddleware;

  beforeEach(() => {
    middleware = new LoggerMiddleware();
  });

  it('should be defined', () => {
    expect(middleware).toBeDefined();
  });

  it('should log requests', () => {
    const req = {} as Request;
    const res = {} as Response;
    const next: NextFunction = jest.fn();

    console.log = jest.fn();

    middleware.use(req, res, next);

    expect(console.log).toHaveBeenCalledWith('Request...');
    expect(next).toHaveBeenCalled();
  });
});