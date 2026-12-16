import { Controller, Get } from '@nestjs/common';
import {
  HEALTH_ROUTE,
  SYSTEM_ROUTE,
  type SystemHealth,
} from '@faraz/contracts';
import { checkSystemHealth } from '@faraz/system';

@Controller(SYSTEM_ROUTE)
export class SystemController {
  @Get(HEALTH_ROUTE)
  getHealth(): SystemHealth {
    const health = checkSystemHealth();
    return { status: health.status, checkedAt: health.checkedAt.toISOString() };
  }
}
