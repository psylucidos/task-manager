import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction) {
    const startTime: number = new Date().getTime();
    await next();
    const endTime: number = new Date().getTime();
    const ms: number = endTime - startTime;
    console.log(`[${req.method}] ${req.path} - ${res.statusCode} in ${ms}ms`);
  }
}