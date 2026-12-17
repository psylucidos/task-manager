import { Controller, Get } from '@nestjs/common';
import { isMaintenanceMode } from './common/maintenance.middleware';

// Unauthenticated, and still answers during maintenance mode. Used by the docker
// healthcheck, the deploy script and the maintenance page (to know when to reload).
@Controller('health')
export class HealthController {
  @Get()
  health() {
    return { status: 'ok', maintenance: isMaintenanceMode() };
  }
}
