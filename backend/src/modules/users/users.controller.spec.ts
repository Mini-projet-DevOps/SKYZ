
import { Reflector } from '@nestjs/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ROLES_KEY } from '../../common/Decorator/roles.decorator.js';
import { Role } from '../../generated/prisma/enums.js';
import { UsersController } from './users.controller.js';

vi.mock('./users.service.js', () => ({ UsersService: class {} }));
vi.mock('../../common/Guard/jwt.guard.js', () => ({ JwtGuard: class {} }));

describe('UsersController', () => {
  const service = {
    getProfile: vi.fn(),
    updateProfile: vi.fn(),
    changePassword: vi.fn(),
    getStats: vi.fn(),
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    changeRole: vi.fn(),
    resetPassword: vi.fn(),
    assignClasse: vi.fn(),
    revokeSession: vi.fn(),
    remove: vi.fn(),
    findChildren: vi.fn(),
    linkChild: vi.fn(),
    unlinkChild: vi.fn(),
  };

  const controller = new UsersController(service as never);
  const dto = {} as never;

  beforeEach(() => vi.clearAllMocks());

  describe('Délégation au service', () => {
    it.each<[keyof typeof service, () => unknown, unknown[]]>([
      ['getProfile', () => controller.getProfile(1), [1]],
      ['updateProfile', () => controller.updateProfile(1, dto), [1, dto]],
      ['changePassword', () => controller.changePassword(1, dto), [1, dto]],
      ['getStats', () => controller.getStats(), []],
      ['create', () => controller.create(dto), [dto]],
      ['findAll', () => controller.findAll(dto), [dto]],
      ['findOne', () => controller.findOne(2), [2]],
      ['update', () => controller.update(2, dto), [2, dto]],
      [
        'changeRole',
        () => controller.changeRole(1, 2, { role: Role.PARENT }),
        [1, 2, Role.PARENT],
      ],
      [
        'resetPassword',
        () => controller.resetPassword(2, { nouveauMotDePasse: 'secret123' }),
        [2, 'secret123'],
      ],
      ['assignClasse', () => controller.assignClasse(2, { classeId: null }), [2, null]],
      ['revokeSession', () => controller.revokeSession(2), [2]],
      ['remove', () => controller.remove(1, 2), [1, 2]],
      ['findChildren', () => controller.findChildren(2), [2]],
      [
        'linkChild',
        () => controller.linkChild(2, { enfantId: 3 }),
        [2, 3],
      ],
      [
        'unlinkChild',
        () => controller.unlinkChild(2, 3),
        [2, 3],
      ],
    ])('%s : délègue au service', (method, call, args) => {
      call();
      expect(service[method]).toHaveBeenCalledWith(...args);
    });
  });

  it('findMyChildren : utilise l’id du token', () => {
    void controller.findMyChildren(7);
    expect(service.findChildren).toHaveBeenCalledWith(7);
  });

  describe('Gestion des rôles', () => {
    it('findMyChildren : réservé à PARENT', () => {
      expect(
        new Reflector().get(ROLES_KEY, UsersController.prototype.findMyChildren),
      ).toEqual([Role.PARENT]);
    });

    const rolesOf = (method: keyof UsersController) =>
      new Reflector().getAllAndOverride<string[]>(ROLES_KEY, [
        UsersController.prototype[method],
        UsersController,
      ]);

    it.each(['getProfile', 'updateProfile', 'changePassword'] as const)(
      '%s : ouvert à tous les rôles',
      (method) => {
        expect(rolesOf(method)).toEqual(Object.values(Role));
      },
    );

    it.each([
      'getStats',
      'create',
      'findAll',
      'findOne',
      'update',
      'changeRole',
      'resetPassword',
      'assignClasse',
      'revokeSession',
      'remove',
    ] as const)('%s : réservé à ADMIN', (method) => {
      expect(rolesOf(method)).toEqual([Role.ADMIN]);
    });

    it.each([
      'findChildren',
      'linkChild',
      'unlinkChild',
    ] as const)('%s : réservé à ADMIN', (method) => {
      expect(rolesOf(method)).toEqual([Role.ADMIN]);
    });
  });
});
