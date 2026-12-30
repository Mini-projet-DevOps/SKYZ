import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ForbiddenException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { BulletinsService } from './bulletins.service.js';

type Utilisateur = { id: number; role: string };

function creerPrisma(utilisateurs: Utilisateur[]) {
  return {
    user: {
      findUnique: vi.fn(({ where }: { where: { id: number } }) => {
        const u = utilisateurs.find((x) => x.id === where.id);
        return Promise.resolve(u ? { ...u, prenom: 'P', nom: 'N', classe: { nom: '3ème A' }, classeId: 1 } : null);
      }),
      findFirst: vi.fn(),
      findMany: vi.fn(),
    },
    trimestre: { findMany: vi.fn(), findUnique: vi.fn() },
    enseignement: { findMany: vi.fn() },
    bulletin: { findUnique: vi.fn() },
  };
}

const ADMIN = { id: 1, role: 'ADMIN' };
const DIRECTION = { id: 2, role: 'DIRECTION' };
const PARENT = { id: 10, role: 'PARENT' };
const ELEVE = { id: 20, role: 'ELEVE' };
const AUTRE_ELEVE = { id: 21, role: 'ELEVE' };
const ENSEIGNANT = { id: 30, role: 'ENSEIGNANT' };

describe('BulletinsService.verifierAcces', () => {
  let prisma: ReturnType<typeof creerPrisma>;
  let service: BulletinsService;

  beforeEach(() => {
    prisma = creerPrisma([ADMIN, DIRECTION, PARENT, ELEVE, AUTRE_ELEVE, ENSEIGNANT]);
    service = new BulletinsService(prisma as never);
  });

  it("autorise l'administrateur et la direction pour n'importe quel élève", async () => {
    await expect(service.verifierAcces(ADMIN.id, 20)).resolves.toBeUndefined();
    await expect(service.verifierAcces(DIRECTION.id, 21)).resolves.toBeUndefined();
  });

  it('autorise un élève pour son propre bulletin seulement', async () => {
    await expect(service.verifierAcces(ELEVE.id, 20)).resolves.toBeUndefined();
    await expect(service.verifierAcces(ELEVE.id, 21)).rejects.toThrow(ForbiddenException);
  });

  it("autorise un parent pour son enfant, en vérifiant le lien dans la base", async () => {
    prisma.user.findFirst.mockResolvedValue({ id: 20 });
    await expect(service.verifierAcces(PARENT.id, 20)).resolves.toBeUndefined();
    expect(prisma.user.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ id: 20, parents: { some: { id: PARENT.id } } }) }),
    );
  });

  it("refuse à un parent le bulletin d'un élève qui n'est pas son enfant", async () => {
    prisma.user.findFirst.mockResolvedValue(null);
    await expect(service.verifierAcces(PARENT.id, 21)).rejects.toThrow(ForbiddenException);
  });

  it('refuse aux enseignants', async () => {
    await expect(service.verifierAcces(ENSEIGNANT.id, 20)).rejects.toThrow(ForbiddenException);
  });

  it("refuse un utilisateur qui n'existe plus", async () => {
    await expect(service.verifierAcces(999, 20)).rejects.toThrow(UnauthorizedException);
  });
});

describe('BulletinsService.listerEnfants', () => {
  it("renvoie les enfants d'un parent avec le nom de leur classe", async () => {
    const prisma = creerPrisma([PARENT]);
    prisma.user.findMany.mockResolvedValue([{ id: 20, prenom: 'Yanis', nom: 'Benali', classe: { nom: 'Terminale S' } }]);
    const service = new BulletinsService(prisma as never);
    await expect(service.listerEnfants(PARENT.id)).resolves.toEqual([{ id: 20, prenom: 'Yanis', nom: 'Benali', classe: 'Terminale S' }]);
  });

  it("renvoie l'élève lui-même quand c'est un élève", async () => {
    const service = new BulletinsService(creerPrisma([ELEVE]) as never);
    await expect(service.listerEnfants(ELEVE.id)).resolves.toEqual([{ id: 20, prenom: 'P', nom: 'N', classe: '3ème A' }]);
  });

  it('renvoie une liste vide pour les autres rôles', async () => {
    const service = new BulletinsService(creerPrisma([ENSEIGNANT]) as never);
    await expect(service.listerEnfants(ENSEIGNANT.id)).resolves.toEqual([]);
  });
});

describe('BulletinsService.obtenirBulletin', () => {
  it("ne lit aucune note si l'accès est refusé", async () => {
    const prisma = creerPrisma([PARENT, AUTRE_ELEVE]);
    prisma.user.findFirst.mockResolvedValue(null);
    const service = new BulletinsService(prisma as never);
    await expect(service.obtenirBulletin(PARENT.id, 21, 1)).rejects.toThrow(ForbiddenException);
    expect(prisma.enseignement.findMany).not.toHaveBeenCalled();
  });

  it('renvoie 404 pour un trimestre inconnu', async () => {
    const prisma = creerPrisma([ADMIN, ELEVE]);
    prisma.trimestre.findUnique.mockResolvedValue(null);
    const service = new BulletinsService(prisma as never);
    await expect(service.obtenirBulletin(ADMIN.id, 20, 99)).rejects.toThrow(NotFoundException);
  });

  it("renvoie 404 si l'identifiant n'est pas celui d'un élève", async () => {
    const service = new BulletinsService(creerPrisma([ADMIN, ENSEIGNANT]) as never);
    await expect(service.obtenirBulletin(ADMIN.id, ENSEIGNANT.id, 1)).rejects.toThrow(NotFoundException);
  });

  it('assemble le bulletin à partir des données de la classe', async () => {
    const prisma = creerPrisma([PARENT, ELEVE]);
    prisma.user.findFirst.mockResolvedValue({ id: 20 });
    prisma.trimestre.findUnique.mockResolvedValue({ nom: 'Trimestre 1 - 2026/2027' });
    prisma.user.findMany.mockResolvedValue([{ id: 20 }, { id: 21 }]);
    prisma.bulletin.findUnique.mockResolvedValue({ decision: "Tableau d'honneur", appreciationGen: null });
    prisma.enseignement.findMany.mockResolvedValue([
      {
        coefficient: 3,
        matiere: { nom: 'Physique' },
        evaluations: [{
          date: new Date(2026, 8, 12), coefficient: 1,
          notes: [
            { eleveId: 20, valeur: 15, estAbsent: false, appreciation: 'Bien' },
            { eleveId: 21, valeur: 9, estAbsent: false, appreciation: 'Secret' },
          ],
        }],
      },
    ]);
    const service = new BulletinsService(prisma as never);

    const bulletin = await service.obtenirBulletin(PARENT.id, 20, 1);
    expect(bulletin).toMatchObject({
      eleveNom: 'P N', classe: '3ème A', trimestre: 'Trimestre 1', anneeScolaire: '2026/2027',
      moyenneGenerale: 15, rang: 1, effectif: 2, mention: "Tableau d'honneur",
    });
    expect(JSON.stringify(bulletin)).not.toContain('Secret');
  });
});
