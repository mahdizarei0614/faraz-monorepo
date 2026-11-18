import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import {
  HEALTH_ROUTE,
  SYSTEM_ROUTE,
  systemHealthSchema,
  type SystemHealth,
} from '@faraz/contracts';
import { checkSystemHealth } from '@faraz/system';

@ApiTags('System')
@Controller(SYSTEM_ROUTE)
export class SystemController {
  @Get(HEALTH_ROUTE)
  @ApiOkResponse({
    description: 'The API process is accepting requests.',
    standardSchema: systemHealthSchema,
  })
  getHealth(): SystemHealth {
    const health = checkSystemHealth();
    return { status: health.status, checkedAt: health.checkedAt.toISOString() };
  }
}
