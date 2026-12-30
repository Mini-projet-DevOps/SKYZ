import { ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Role } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { BulletinData } from './bulletin-types.js';
import { genererBulletinPdf } from './bulletin-pdf.js';
import { composerBulletin } from './bulletins-calcul.js';

export interface EnfantDto {
  id: number;
  prenom: string;
  nom: string;
  classe: string | null;
}

const SELECTION_ENFANT = {
  id: true,
  prenom: true,
  nom: true,
  classe: { select: { nom: true } },
} as const;

const versEnfantDto = (u: { id: number; prenom: string; nom: string; classe: { nom: string } | null }): EnfantDto => ({
  id: u.id,
  prenom: u.prenom,
  nom: u.nom,
  classe: u.classe?.nom ?? null,
});

@Injectable()
export class BulletinsService {
  constructor(private readonly prisma: PrismaService) {}

  listerTrimestres() {
    return this.prisma.trimestre.findMany({
      select: { id: true, nom: true },
      orderBy: { dateDebut: 'asc' },
    });
  }

  /** Enfants d'un parent, ou l'élève lui-même. Les autres rôles n'ont pas d'espace Famille. */
  async listerEnfants(utilisateurId: number): Promise<EnfantDto[]> {
    const utilisateur = await this.prisma.user.findUnique({
      where: { id: utilisateurId },
      select: { ...SELECTION_ENFANT, role: true },
    });
    if (!utilisateur) throw new UnauthorizedException('Utilisateur inconnu');

    if (utilisateur.role === Role.ELEVE) return [versEnfantDto(utilisateur)];
    if (utilisateur.role !== Role.PARENT) return [];

    const enfants = await this.prisma.user.findMany({
      where: { role: Role.ELEVE, parents: { some: { id: utilisateurId } } },
      select: SELECTION_ENFANT,
      orderBy: [{ prenom: 'asc' }, { nom: 'asc' }],
    });
    return enfants.map(versEnfantDto);
  }

  /**
   * Règle d'accès : la direction et l'administrateur voient tout, un élève ne voit que son
   * bulletin, un parent ne voit que ceux de SES enfants. Les enseignants n'y ont pas accès.
   */
  async verifierAcces(utilisateurId: number, eleveId: number): Promise<void> {
    const utilisateur = await this.prisma.user.findUnique({
      where: { id: utilisateurId },
      select: { id: true, role: true },
    });
    if (!utilisateur) throw new UnauthorizedException('Utilisateur inconnu');

    if (utilisateur.role === Role.ADMIN || utilisateur.role === Role.DIRECTION) return;
    if (utilisateur.role === Role.ELEVE && utilisateur.id === eleveId) return;
    if (utilisateur.role === Role.PARENT) {
      const lien = await this.prisma.user.findFirst({
        where: { id: eleveId, role: Role.ELEVE, parents: { some: { id: utilisateur.id } } },
        select: { id: true },
      });
      if (lien) return;
    }
    throw new ForbiddenException("Vous n'avez pas accès à ce bulletin.");
  }

  async obtenirBulletin(utilisateurId: number, eleveId: number, trimestreId: number): Promise<BulletinData> {
    await this.verifierAcces(utilisateurId, eleveId);

    const eleve = await this.prisma.user.findUnique({
      where: { id: eleveId },
      select: { id: true, prenom: true, nom: true, role: true, classeId: true, classe: { select: { nom: true } } },
    });
    if (!eleve || eleve.role !== Role.ELEVE) throw new NotFoundException('Élève introuvable.');
    if (eleve.classeId === null || !eleve.classe) throw new NotFoundException("Cet élève n'est dans aucune classe.");

    const trimestre = await this.prisma.trimestre.findUnique({
      where: { id: trimestreId },
      select: { nom: true },
    });
    if (!trimestre) throw new NotFoundException('Trimestre introuvable.');

    const [camarades, enseignements, stocke] = await Promise.all([
      this.prisma.user.findMany({
        where: { classeId: eleve.classeId, role: Role.ELEVE },
        select: { id: true },
      }),
      this.prisma.enseignement.findMany({
        where: { classeId: eleve.classeId },
        orderBy: { id: 'asc' },
        select: {
          coefficient: true,
          matiere: { select: { nom: true } },
          evaluations: {
            where: { trimestreId },
            orderBy: { date: 'asc' },
            select: {
              date: true,
              coefficient: true,
              notes: { select: { eleveId: true, valeur: true, estAbsent: true, appreciation: true } },
            },
          },
        },
      }),
      this.prisma.bulletin.findUnique({
        where: { eleveId_trimestreId: { eleveId, trimestreId } },
        select: { decision: true, appreciationGen: true },
      }),
    ]);

    return composerBulletin({
      eleve,
      classe: eleve.classe.nom,
      trimestreNom: trimestre.nom,
      elevesIds: camarades.map((c) => c.id),
      enseignements: enseignements.map((e) => ({
        matiere: e.matiere.nom,
        coefficient: e.coefficient,
        evaluations: e.evaluations,
      })),
      mention: stocke?.decision ?? null,
      appreciationConseil: stocke?.appreciationGen ?? null,
    });
  }

  async genererPdf(utilisateurId: number, eleveId: number, trimestreId: number): Promise<Buffer> {
    const bulletin = await this.obtenirBulletin(utilisateurId, eleveId, trimestreId);
    return genererBulletinPdf(bulletin);
  }
}
