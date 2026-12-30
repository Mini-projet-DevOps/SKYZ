import { Controller, Get, UseGuards } from '@nestjs/common';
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
}
