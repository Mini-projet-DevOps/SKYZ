import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Prisma } from '../../generated/prisma/client.js';
import { TrimestresService } from './trimestres.service.js';

vi.mock('../../prisma/prisma.service.js', () => ({ PrismaService: class {} }));

describe('TrimestresService', () => {
  const prisma = {
    trimestre: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      findFirst: vi.fn(),
    },
  };
  const service = new TrimestresService(prisma as never);
  const duplicate = () =>
    new Prisma.PrismaClientKnownRequestError('dup', {
      code: 'P2002',
      clientVersion: '7',
    });

  beforeEach(() => vi.resetAllMocks());

  const dto = { nom: 'T1', dateDebut: '2026-09-01', dateFin: '2026-12-15' };

  it('create : convertit les dates', async () => {
    await service.create(dto);
    expect(prisma.trimestre.create.mock.calls[0][0].data.dateDebut).toEqual(
      new Date('2026-09-01'),
    );
  });

  it('create : refuse des dates inversées', async () => {
    await expect(
      service.create({ ...dto, dateFin: '2026-08-01' }),
    ).rejects.toThrow(BadRequestException);
    expect(prisma.trimestre.create).not.toHaveBeenCalled();
  });

  it('create : refuse un chevauchement', async () => {
    prisma.trimestre.findFirst.mockResolvedValue({ nom: 'T0' });
    await expect(service.create(dto)).rejects.toThrow(ConflictException);
  });

  it('update : valide avec les dates existantes', async () => {
    prisma.trimestre.findUnique.mockResolvedValue({
      dateDebut: new Date('2026-09-01'),
      dateFin: new Date('2026-12-15'),
    });
    await expect(
      service.update(1, { dateFin: '2026-08-01' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('remove : refuse si des évaluations existent', async () => {
    prisma.trimestre.findUnique.mockResolvedValue({
      _count: { evaluations: 1, bulletins: 0 },
    });
    await expect(service.remove(1)).rejects.toThrow(ConflictException);
  });
});
