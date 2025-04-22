import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const startTime: number = Date.now();

    const logRequest = () => {
      const endTime: number = Date.now();
      const ms: number = endTime - startTime;
      console.log(`[${req.method}] ${req.originalUrl} - ${res.statusCode} in ${ms}ms`);
    };

    const logError = (err: Error) => {
      const endTime: number = Date.now();
      const ms: number = endTime - startTime;
      console.error(`[${req.method}] ${req.originalUrl} - ERROR in ${ms}ms:`, err);
    };

    res.on('finish', logRequest);
    res.on('error', logError);

    next();
  }
}