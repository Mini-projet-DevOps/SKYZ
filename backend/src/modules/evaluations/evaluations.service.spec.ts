import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { EvaluationsService } from './evaluations.service.js';

vi.mock('../prisma/prisma.service.js', () => ({
  PrismaService: class {},
}));

describe('EvaluationsService — Règle maxEvaluationsParJour', () => {
  let service: EvaluationsService;
  let prismaMock: {
    trimestre: { findUnique: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn> };
    enseignement: { findUnique: ReturnType<typeof vi.fn> };
    evaluation: {
      count: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
      delete: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(() => {
    prismaMock = {
      trimestre: { findUnique: vi.fn(), update: vi.fn() },
      enseignement: { findUnique: vi.fn() },
      evaluation: { count: vi.fn(), create: vi.fn(), findMany: vi.fn(), delete: vi.fn() },
    };
    service = new EvaluationsService(prismaMock as never);
  });

  it('devrait créer une évaluation si le quota journalier de la classe n’est pas atteint', async () => {
    prismaMock.trimestre.findUnique.mockResolvedValue({ id: 1, maxEvaluationsParJour: 2 });
    prismaMock.enseignement.findUnique.mockResolvedValue({
      id: 10,
      classeId: 5,
      classe: { nom: 'Terminale S' },
      matiere: { nom: 'Maths' },
    });
    prismaMock.evaluation.count.mockResolvedValue(1); // 1 seule évaluation prévue ce jour (< 2)
    prismaMock.evaluation.create.mockResolvedValue({ id: 99, titre: 'DS1' });

    const res = await service.create({
      titre: 'DS1',
      date: '2026-12-28T10:00:00.000Z',
      enseignementId: 10,
      trimestreId: 1,
    });

    expect(res).toEqual({ id: 99, titre: 'DS1' });
    expect(prismaMock.evaluation.create).toHaveBeenCalledTimes(1);
  });

  it('devrait rejeter la création (BadRequestException) si le quota maxEvaluationsParJour est atteint', async () => {
    prismaMock.trimestre.findUnique.mockResolvedValue({ id: 1, maxEvaluationsParJour: 2 });
    prismaMock.enseignement.findUnique.mockResolvedValue({
      id: 10,
      classeId: 5,
      classe: { nom: 'Terminale S' },
      matiere: { nom: 'Maths' },
    });
    prismaMock.evaluation.count.mockResolvedValue(2); // Déjà 2 évaluations ce jour (== 2)

    await expect(
      service.create({
        titre: 'DS3 en conflit',
        date: '2026-12-28T14:00:00.000Z',
        enseignementId: 10,
        trimestreId: 1,
      }),
    ).rejects.toThrow(BadRequestException);

    expect(prismaMock.evaluation.create).not.toHaveBeenCalled();
  });
});