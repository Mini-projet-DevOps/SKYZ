import {
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Prisma } from '../../generated/prisma/client.js';
import { MatieresService } from './matieres.service.js';

vi.mock('../../prisma/prisma.service.js', () => ({ PrismaService: class {} }));

describe('MatieresService', () => {
  const prisma = {
    matiere: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };
  const service = new MatieresService(prisma as never);
  const duplicate = () =>
    new Prisma.PrismaClientKnownRequestError('dup', {
      code: 'P2002',
      clientVersion: '7',
    });

  beforeEach(() => vi.resetAllMocks());

  it('404 si absent', async () => {
    prisma.matiere.findUnique.mockResolvedValue(null);
    await expect(service.findOne(9)).rejects.toThrow(NotFoundException);
    await expect(service.remove(9)).rejects.toThrow(NotFoundException);
  });

  it('409 si le nom existe déjà', async () => {
    prisma.matiere.create.mockRejectedValue(duplicate());
    await expect(service.create({ nom: 'Maths' })).rejects.toThrow(ConflictException);
  });

  it('remove : refuse si des données sont liées', async () => {
    prisma.matiere.findUnique.mockResolvedValue({ _count: { enseignements: 1 } });
    await expect(service.remove(1)).rejects.toThrow(ConflictException);
    expect(prisma.matiere.delete).not.toHaveBeenCalled();
  });

  it('remove : supprime si rien n’est lié', async () => {
    prisma.matiere.findUnique.mockResolvedValue({ _count: { enseignements: 0 } });
    await service.remove(1);
    expect(prisma.matiere.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });
});
