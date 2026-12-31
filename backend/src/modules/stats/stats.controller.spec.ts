import { Reflector } from '@nestjs/core';
import { describe, expect, it, vi } from 'vitest';
import { ROLES_KEY } from '../../common/Decorator/roles.decorator.js';
import { Role } from '../../generated/prisma/enums.js';
import { StatsController } from './stats.controller.js';

vi.mock('./stats.service.js', () => ({ StatsService: class {} }));
vi.mock('../../common/Guard/jwt.guard.js', () => ({ JwtGuard: class {} }));

describe('StatsController', () => {
  it('délègue au service', () => {
    const service = { getOverview: vi.fn() };
    void new StatsController(service as never).getOverview();
    expect(service.getOverview).toHaveBeenCalled();
  });

  it('est réservé à ADMIN et DIRECTION', () => {
    expect(
      new Reflector().get(ROLES_KEY, StatsController.prototype.getOverview),
    ).toEqual([Role.ADMIN, Role.DIRECTION]);
  });
});
