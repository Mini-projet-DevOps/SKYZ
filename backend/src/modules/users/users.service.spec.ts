import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import bcrypt from 'bcrypt';
import { vi } from 'vitest';
import { Prisma } from '../../generated/prisma/client.js';
import { Role } from '../../generated/prisma/enums.js';
import { UsersService } from './users.service.js';

vi.mock('../../prisma/prisma.service.js', () => ({ PrismaService: class {} }));
vi.mock('bcrypt', () => ({
  default: { hash: vi.fn(), compare: vi.fn() },
}));

const usage = (role: Role, counts = {}) => ({
  role,
  _count: { enseignements: 0, notes: 0, bulletins: 0, ...counts },
});

describe('UsersService', () => {
  const prisma = {
    user: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      groupBy: vi.fn(),
    },
    classe: { count: vi.fn() },
    $transaction: vi.fn(),
  };
  const service = new UsersService(prisma as never);
  const hash = vi.mocked(bcrypt.hash) as unknown as ReturnType<typeof vi.fn>;
  const compare = vi.mocked(bcrypt.compare) as unknown as ReturnType<typeof vi.fn>;

  const newUser = {
    email: 'a@test.com',
    motDePasse: 'secret123',
    nom: 'Test',
    prenom: 'Amine',
  };
  const duplicate = () =>
    new Prisma.PrismaClientKnownRequestError('dup', {
      code: 'P2002',
      clientVersion: '7',
    });

  beforeEach(() => {
    vi.resetAllMocks();
    hash.mockResolvedValue('hashed');
  });

  describe('profil', () => {
    it('getProfile : ne sélectionne aucun secret', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 1 });
      await expect(service.getProfile(1)).resolves.toEqual({ id: 1 });
      const { select } = prisma.user.findUnique.mock.calls[0][0];
      expect(select).not.toHaveProperty('motDePasse');
      expect(select).not.toHaveProperty('refreshToken');
    });

    it('getProfile et findOne : 404 si absent', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(service.getProfile(9)).rejects.toThrow(NotFoundException);
      await expect(service.findOne(9)).rejects.toThrow(NotFoundException);
    });

    it('updateProfile : ignore email et rôle', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 1 });
      await service.updateProfile(1, { nom: 'N', email: 'x@y.z', role: Role.ADMIN } as never);
      expect(prisma.user.update.mock.calls[0][0].data).toStrictEqual({
        nom: 'N',
        prenom: undefined,
      });
    });

    it('changePassword : hache et révoque la session', async () => {
      prisma.user.findUnique.mockResolvedValue({ motDePasse: 'h' });
      compare.mockResolvedValue(true);
      await service.changePassword(1, { ancienMotDePasse: 'ancien123', nouveauMotDePasse: 'nouveau123' });
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { motDePasse: 'hashed', refreshToken: null },
      });
    });

    it.each([
      [false, 'nouveau123'],
      [true, 'ancien123'],
    ])('changePassword : refuse (ancien valide=%s, nouveau=%s)', async (valid, next) => {
      prisma.user.findUnique.mockResolvedValue({ motDePasse: 'h' });
      compare.mockResolvedValue(valid);
      await expect(
        service.changePassword(1, { ancienMotDePasse: 'ancien123', nouveauMotDePasse: next }),
      ).rejects.toThrow(BadRequestException);
      expect(prisma.user.update).not.toHaveBeenCalled();
    });
  });

  describe('création et mise à jour', () => {
    it('create : ELEVE par défaut, mot de passe haché', async () => {
      await service.create(newUser);
      expect(prisma.user.create.mock.calls[0][0].data).toMatchObject({
        role: Role.ELEVE,
        motDePasse: 'hashed',
      });
    });

    it('create : classe réservée aux élèves', async () => {
      await expect(
        service.create({ ...newUser, role: Role.PARENT, classeId: 1 }),
      ).rejects.toThrow(BadRequestException);
    });

    it('create : classe inexistante', async () => {
      prisma.classe.count.mockResolvedValue(0);
      await expect(service.create({ ...newUser, classeId: 9 })).rejects.toThrow(NotFoundException);
    });

    it('create et update : email déjà pris', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 1 });
      prisma.user.create.mockRejectedValue(duplicate());
      prisma.user.update.mockRejectedValue(duplicate());
      await expect(service.create(newUser)).rejects.toThrow(ConflictException);
      await expect(service.update(1, { email: 'a@test.com' })).rejects.toThrow(ConflictException);
    });

    it('create : propage les autres erreurs', async () => {
      prisma.user.create.mockRejectedValue(new Error('db'));
      await expect(service.create(newUser)).rejects.toThrow('db');
    });
  });

  describe('lecture', () => {
    it('findAll : pagination et recherche', async () => {
      prisma.$transaction.mockResolvedValue([[{ id: 1 }], 21]);
      const result = await service.findAll({
        page: 2, limit: 10, search: 'am', sortBy: 'nom', order: 'asc',
      });
      expect(result.meta).toEqual({ total: 21, page: 2, limit: 10, totalPages: 3 });
      expect(prisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 10, take: 10 }),
      );
      expect(prisma.user.findMany.mock.calls[0][0].where.OR).toHaveLength(3);
    });

    it('getStats : inclut les rôles à zéro', async () => {
      prisma.user.groupBy.mockResolvedValue([{ role: Role.ADMIN, _count: { _all: 2 } }]);
      const stats = await service.getStats();
      expect(stats.total).toBe(2);
      expect(stats.parRole).toMatchObject({ ADMIN: 2, ELEVE: 0 });
    });
  });

  describe('administration', () => {
    it('changeRole et remove : interdits sur soi-même', async () => {
      await expect(service.changeRole(1, 1, Role.ELEVE)).rejects.toThrow(BadRequestException);
      await expect(service.remove(1, 1)).rejects.toThrow(BadRequestException);
    });

    it.each([
      [Role.ENSEIGNANT, { enseignements: 1 }],
      [Role.ELEVE, { notes: 1 }],
      [Role.ELEVE, { bulletins: 1 }],
    ])('%s avec données liées : ni changement ni suppression', async (role, counts) => {
      prisma.user.findUnique.mockResolvedValue(usage(role, counts));
      await expect(service.changeRole(1, 2, Role.PARENT)).rejects.toThrow(ConflictException);
      await expect(service.remove(1, 2)).rejects.toThrow(ConflictException);
      expect(prisma.user.delete).not.toHaveBeenCalled();
    });

    it('changeRole : nettoie les liens et révoque la session', async () => {
      prisma.user.findUnique.mockResolvedValue(usage(Role.ELEVE));
      await service.changeRole(1, 2, Role.PARENT);
      expect(prisma.user.update.mock.calls[0][0].data).toEqual({
        role: Role.PARENT, refreshToken: null, classeId: null, parents: { set: [] },
      });
    });

    it('changeRole : rien à faire si le rôle est identique', async () => {
      prisma.user.findUnique.mockResolvedValue(usage(Role.PARENT));
      await service.changeRole(1, 2, Role.PARENT);
      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('remove : supprime un compte sans données', async () => {
      prisma.user.findUnique.mockResolvedValue(usage(Role.PARENT));
      await service.remove(1, 2);
      expect(prisma.user.delete).toHaveBeenCalledWith({ where: { id: 2 } });
    });

    it('resetPassword et revokeSession : invalident le refresh token', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 2 });
      await service.resetPassword(2, 'secret123');
      await service.revokeSession(2);
      expect(prisma.user.update).toHaveBeenNthCalledWith(1, {
        where: { id: 2 }, data: { motDePasse: 'hashed', refreshToken: null },
      });
      expect(prisma.user.update).toHaveBeenNthCalledWith(2, {
        where: { id: 2 }, data: { refreshToken: null },
      });
    });

    it('assignClasse : retire un élève de sa classe', async () => {
      prisma.user.findUnique.mockResolvedValue({ role: Role.ELEVE });
      await service.assignClasse(2, null);
      expect(prisma.classe.count).not.toHaveBeenCalled();
      expect(prisma.user.update.mock.calls[0][0].data).toEqual({ classeId: null });
    });
  });

  describe('parent ↔ enfants', () => {
    it('linkChild : lie un élève à un parent', async () => {
      prisma.user.findUnique
        .mockResolvedValueOnce({ role: Role.PARENT })
        .mockResolvedValueOnce({ role: Role.ELEVE })
        .mockResolvedValue({ role: Role.PARENT });
      prisma.user.findMany.mockResolvedValue([{ id: 3 }]);
      await expect(service.linkChild(2, 3)).resolves.toEqual([{ id: 3 }]);
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 2 }, data: { enfants: { connect: { id: 3 } } },
      });
    });

    it('unlinkChild : délie l’enfant', async () => {
      prisma.user.findUnique.mockResolvedValue({ role: Role.PARENT });
      await service.unlinkChild(2, 3);
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 2 }, data: { enfants: { disconnect: { id: 3 } } },
      });
    });

    it('refuse un mauvais rôle', async () => {
      prisma.user.findUnique.mockResolvedValue({ role: Role.ADMIN });
      await expect(service.findChildren(2)).rejects.toThrow(BadRequestException);
      await expect(service.linkChild(2, 3)).rejects.toThrow(BadRequestException);
    });
  });
});
