import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateEvaluationDto } from './dto/create-evaluation.dto.js';

@Injectable()
export class EvaluationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateEvaluationDto) {
    // 1. Vérifier que le trimestre et l'enseignement existent
    const trimestre = await this.prisma.trimestre.findUnique({
      where: { id: dto.trimestreId },
    });
    if (!trimestre) {
      throw new NotFoundException(`Trimestre #${dto.trimestreId} introuvable.`);
    }

    const enseignement = await this.prisma.enseignement.findUnique({
      where: { id: dto.enseignementId },
      include: { classe: true, matiere: true },
    });
    if (!enseignement) {
      throw new NotFoundException(`Enseignement #${dto.enseignementId} introuvable.`);
    }

    // 2. RÈGLE MÉTIER CRITIQUE : Vérifier le quota maxEvaluationsParJour pour cette classe à cette date
    const evalDate = new Date(dto.date);
    const startOfDay = new Date(evalDate);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(evalDate);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const countSameDay = await this.prisma.evaluation.count({
      where: {
        trimestreId: dto.trimestreId,
        enseignement: {
          classeId: enseignement.classeId,
        },
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
    });

    if (countSameDay >= trimestre.maxEvaluationsParJour) {
      throw new BadRequestException(
        `Quota dépassé : la classe ${enseignement.classe.nom} a déjà ${countSameDay} évaluation(s) prévue(s) ce jour (max autorisé : ${trimestre.maxEvaluationsParJour}).`,
      );
    }

    // 3. Créer l'évaluation
    return this.prisma.evaluation.create({
      data: {
        titre: dto.titre,
        type: dto.type ?? 'DEVOIR',
        date: evalDate,
        coefficient: dto.coefficient ?? 1.0,
        enseignementId: dto.enseignementId,
        trimestreId: dto.trimestreId,
      },
      include: {
        enseignement: { include: { classe: true, matiere: true } },
        trimestre: true,
      },
    });
  }

  async findEnseignements() {
    return this.prisma.enseignement.findMany({
        include: {
        classe: true,
        matiere: true,
        enseignant: { select: { id: true, nom: true, prenom: true } },
        },
        orderBy: [{ classe: { nom: 'asc' } }, { matiere: { nom: 'asc' } }],
    });
  }


  async findAll(classeId?: number) {
    return this.prisma.evaluation.findMany({
      where: classeId ? { enseignement: { classeId } } : undefined,
      include: {
        enseignement: { include: { classe: true, matiere: true, enseignant: true } },
        trimestre: true,
      },
      orderBy: { date: 'asc' },
    });
  }

  async updateQuotaTrimestre(trimestreId: number, maxEvaluationsParJour: number) {
    if (maxEvaluationsParJour < 1) {
      throw new BadRequestException('Le quota journalier doit être au moins de 1.');
    }
    return this.prisma.trimestre.update({
      where: { id: trimestreId },
      data: { maxEvaluationsParJour },
    });
  }

  async remove(id: number) {
    return this.prisma.evaluation.delete({ where: { id } });
  }
}
