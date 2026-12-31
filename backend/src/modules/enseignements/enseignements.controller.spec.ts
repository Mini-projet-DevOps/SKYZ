import { Reflector } from '@nestjs/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ROLES_KEY } from '../../common/Decorator/roles.decorator.js';
import { Role } from '../../generated/prisma/enums.js';
import { EnseignementsController } from './enseignements.controller.js';

vi.mock('./enseignements.service.js', () => ({ EnseignementsService: class {} }));
vi.mock('../../common/Guard/jwt.guard.js', () => ({ JwtGuard: class {} }));

describe('EnseignementsController', () => {
  const service = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };
  const controller = new EnseignementsController(service as never);
  const dto = {} as never;

  beforeEach(() => vi.clearAllMocks());

  it.each<[keyof typeof service, () => unknown, unknown[]]>([
    ['create', () => controller.create(dto), [dto]],
    ['findAll', () => controller.findAll(dto), [dto]],
    ['findOne', () => controller.findOne(2), [2]],
    ['update', () => controller.update(2, dto), [2, dto]],
    ['remove', () => controller.remove(2), [2]],
  ])('%s : délègue au service', (method, call, args) => {
    call();
    expect(service[method]).toHaveBeenCalledWith(...args);
  });

  const rolesOf = (method: keyof EnseignementsController) =>
    new Reflector().get<Role[]>(ROLES_KEY, EnseignementsController.prototype[method]);

  it.each(['create', 'update', 'remove'] as const)(
    '%s : réservé à ADMIN',
    (method) => expect(rolesOf(method)).toEqual([Role.ADMIN]),
  );

  it.each(['findAll', 'findOne'] as const)(
    '%s : ADMIN et DIRECTION',
    (method) => expect(rolesOf(method)).toEqual([Role.ADMIN, Role.DIRECTION]),
  );
});
