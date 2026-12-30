import { Injectable } from '@nestjs/common';
import { Role } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class StatsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview() {
    const now = new Date();
    const [
      roles,
      classes,
      teachers,
      matieres,
      enseignements,
      elevesSansClasse,
      elevesSansParent,
      evaluations,
      notes,
      absences,
      trimestreActif,
    ] = await Promise.all([
      this.prisma.user.groupBy({ by: ['role'], _count: { _all: true } }),
      this.prisma.classe.findMany({
        select: {
          id: true,
          nom: true,
          _count: { select: { eleves: true, enseignements: true } },
        },
        orderBy: [{ niveau: 'asc' }, { nom: 'asc' }],
      }),
      this.prisma.user.findMany({
        where: { role: Role.ENSEIGNANT },
        select: {
          id: true,
          nom: true,
          prenom: true,
          _count: { select: { enseignements: true } },
        },
        orderBy: { nom: 'asc' },
      }),
      this.prisma.matiere.count(),
      this.prisma.enseignement.count(),
      this.prisma.user.count({ where: { role: Role.ELEVE, classeId: null } }),
      this.prisma.user.count({
        where: { role: Role.ELEVE, parents: { none: {} } },
      }),
      this.prisma.evaluation.count(),
      this.prisma.note.count(),
      this.prisma.note.count({ where: { estAbsent: true } }),
      this.prisma.trimestre.findFirst({
        where: { dateDebut: { lte: now }, dateFin: { gte: now } },
        select: { id: true, nom: true, dateDebut: true, dateFin: true },
      }),
    ]);

    const parRole = Object.fromEntries(
      Object.values(Role).map((role) => [
        role,
        roles.find((r) => r.role === role)?._count._all ?? 0,
      ]),
    ) as Record<Role, number>;

    return {
      parRole,
      totaux: {
        utilisateurs: roles.reduce((sum, r) => sum + r._count._all, 0),
        classes: classes.length,
        matieres,
        enseignements,
        evaluations,
        notes,
        absences,
      },
      alertes: {
        elevesSansClasse,
        elevesSansParent,
        classesSansAffectation: classes.filter((c) => !c._count.enseignements)
          .length,
        enseignantsSansAffectation: teachers.filter(
          (t) => !t._count.enseignements,
        ).length,
      },
      effectifs: classes.map((c) => ({
        id: c.id,
        nom: c.nom,
        eleves: c._count.eleves,
        matieres: c._count.enseignements,
      })),
      enseignants: teachers.map((t) => ({
        id: t.id,
        nom: `${t.prenom} ${t.nom}`,
        affectations: t._count.enseignements,
      })),
      trimestreActif,
    };
  }
}
