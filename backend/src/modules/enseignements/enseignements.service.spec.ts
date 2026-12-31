import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Prisma } from '../../generated/prisma/client.js';
import { EnseignementsService } from './enseignements.service.js';

vi.mock('../../prisma/prisma.service.js', () => ({ PrismaService: class {} }));

describe('EnseignementsService', () => {
  const prisma = {
    enseignement: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    classe: {
      count: vi.fn(),
    },
    matiere: {
      count: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
  };
  const service = new EnseignementsService(prisma as never);
  const duplicate = () =>
    new Prisma.PrismaClientKnownRequestError('dup', {
      code: 'P2002',
      clientVersion: '7',
    });

  beforeEach(() => vi.resetAllMocks());

  const dto = { classeId: 1, matiereId: 2, enseignantId: 3 };
  const validRefs = (role = 'ENSEIGNANT') => {
    prisma.classe.count.mockResolvedValue(1);
    prisma.matiere.count.mockResolvedValue(1);
    prisma.user.findUnique.mockResolvedValue({ role });
  };

  it('create : affecte un enseignant', async () => {
    validRefs();
    await service.create(dto);
    expect(prisma.enseignement.create).toHaveBeenCalled();
  });

  it('create : refuse un non-enseignant', async () => {
    validRefs('PARENT');
    await expect(service.create(dto)).rejects.toThrow(BadRequestException);
  });

  it('create : 404 si la classe n’existe pas', async () => {
    prisma.classe.count.mockResolvedValue(0);
    await expect(service.create(dto)).rejects.toThrow(NotFoundException);
  });

  it('create : 409 si la matière est déjà affectée', async () => {
    validRefs();
    prisma.enseignement.create.mockRejectedValue(duplicate());
    await expect(service.create(dto)).rejects.toThrow(ConflictException);
  });

  it('remove : refuse si des évaluations existent', async () => {
    prisma.enseignement.findUnique.mockResolvedValue({
      _count: { evaluations: 1 },
    });
    await expect(service.remove(1)).rejects.toThrow(ConflictException);
  });
});
