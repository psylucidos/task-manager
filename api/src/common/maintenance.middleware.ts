import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { NextFunction, Request, Response } from 'express';

// dist/common/ -> <app root>/assets/maintenance.html (same layout locally and in the docker image)
const MAINTENANCE_PAGE = join(__dirname, '..', '..', 'assets', 'maintenance.html');

export const HEALTH_PATH = '/api/health';

/**
 * Maintenance mode is on while the file at MAINTENANCE_FLAG exists. In docker
 * this is a bind-mounted file on the server, toggled with `npm run maintenance:on|off`,
 * so no restart is needed. Without MAINTENANCE_FLAG set, maintenance mode is disabled.
 */
export function isMaintenanceMode(): boolean {
  const flag = process.env.MAINTENANCE_FLAG;
  return !!flag && existsSync(flag);
}

/**
 * Plain express middleware, registered in main.ts before anything else
 * (including the static frontend) so it can short-circuit every request.
 */
export function maintenanceMiddleware() {
  let page: string | undefined;

  return (req: Request, res: Response, next: NextFunction) => {
    if (req.path === HEALTH_PATH || !isMaintenanceMode()) return next();

    res.status(503);
    res.setHeader('Retry-After', '120');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Maintenance', '1');

    if (req.path === '/api' || req.path.startsWith('/api/')) {
      res.json({
        statusCode: 503,
        error: 'Service Unavailable',
        message: 'Task Manager is down for maintenance. Please try again shortly.',
      });
      return;
    }

    page ??= readFileSync(MAINTENANCE_PAGE, 'utf8');
    res.type('html').send(page);
  };
}
