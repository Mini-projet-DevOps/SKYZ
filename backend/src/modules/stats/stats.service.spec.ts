import { describe, expect, it, vi } from 'vitest';
import { StatsService } from './stats.service.js';

vi.mock('../../prisma/prisma.service.js', () => ({ PrismaService: class {} }));

describe('StatsService', () => {
  it('agrège les rôles, effectifs et alertes', async () => {
    const zero = () => vi.fn().mockResolvedValue(0);
    const prisma = {
      user: {
        groupBy: vi.fn().mockResolvedValue([{ role: 'ELEVE', _count: { _all: 3 } }]),
        findMany: vi.fn().mockResolvedValue([
          { id: 1, nom: 'B', prenom: 'A', _count: { enseignements: 0 } },
        ]),
        count: zero(),
      },
      classe: {
        findMany: vi.fn().mockResolvedValue([
          { id: 1, nom: '3A', _count: { eleves: 3, enseignements: 0 } },
        ]),
      },
      matiere: { count: zero() },
      enseignement: { count: zero() },
      evaluation: { count: zero() },
      note: { count: zero() },
      trimestre: { findFirst: vi.fn().mockResolvedValue(null) },
    };

    const result = await new StatsService(prisma as never).getOverview();

    expect(result.parRole).toMatchObject({ ELEVE: 3, ADMIN: 0 });
    expect(result.totaux).toMatchObject({ utilisateurs: 3, classes: 1 });
    expect(result.alertes).toMatchObject({
      classesSansAffectation: 1,
      enseignantsSansAffectation: 1,
    });
    expect(result.effectifs[0].eleves).toBe(3);
  });
});
