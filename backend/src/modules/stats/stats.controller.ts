import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { Roles } from '../../common/Decorator/roles.decorator.js';
import { JwtGuard } from '../../common/Guard/jwt.guard.js';
import { RolesGuard } from '../../common/Guard/roles.guard.js';
import { Role } from '../../generated/prisma/enums.js';
import { StatsService } from './stats.service.js';

@Controller('stats')
@UseGuards(JwtGuard, RolesGuard)
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get()
  @Roles(Role.ADMIN, Role.DIRECTION)
  getOverview() {
    return this.statsService.getOverview();
  }

  @Get('inscriptions')
  @Roles(Role.ADMIN, Role.DIRECTION)
  getInscriptions(@Query('jours') jours?: string) {
    const value = Number(jours);
    return this.statsService.getInscriptions([1, 7, 30, 365].includes(value) ? value : 30);
  }
}
