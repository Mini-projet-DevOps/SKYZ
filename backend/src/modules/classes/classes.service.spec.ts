import {
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Prisma } from '../../generated/prisma/client.js';
import { ClassesService } from './classes.service.js';

vi.mock('../../prisma/prisma.service.js', () => ({ PrismaService: class {} }));

describe('ClassesService', () => {
  const prisma = {
    classe: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };
  const service = new ClassesService(prisma as never);
  const duplicate = () =>
    new Prisma.PrismaClientKnownRequestError('dup', {
      code: 'P2002',
      clientVersion: '7',
    });

  beforeEach(() => vi.resetAllMocks());

  it('404 si absent', async () => {
    prisma.classe.findUnique.mockResolvedValue(null);
    await expect(service.findOne(9)).rejects.toThrow(NotFoundException);
    await expect(service.remove(9)).rejects.toThrow(NotFoundException);
  });

  it('409 si le nom existe déjà', async () => {
    prisma.classe.create.mockRejectedValue(duplicate());
    await expect(service.create({ nom: '3A', niveau: '3ème' })).rejects.toThrow(ConflictException);
  });

  it('remove : refuse si des données sont liées', async () => {
    prisma.classe.findUnique.mockResolvedValue({ _count: { eleves: 1, enseignements: 0, bulletins: 0 } });
    await expect(service.remove(1)).rejects.toThrow(ConflictException);
    expect(prisma.classe.delete).not.toHaveBeenCalled();
  });

  it('remove : supprime si rien n’est lié', async () => {
    prisma.classe.findUnique.mockResolvedValue({ _count: { eleves: 0, enseignements: 0, bulletins: 0 } });
    await service.remove(1);
    expect(prisma.classe.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });
});
