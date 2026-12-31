import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { handleUnique } from '../../common/utils/prisma-error.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { Role } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateEnseignementDto } from './dto/create-enseignement.dto.js';
import { QueryEnseignementsDto } from './dto/query-enseignements.dto.js';
import { UpdateEnseignementDto } from './dto/update-enseignement.dto.js';

/** Liste blanche : aucun secret de l'enseignant ne sort. */
const enseignementSelect = {
  id: true,
  coefficient: true,
  classe: { select: { id: true, nom: true, niveau: true } },
  matiere: { select: { id: true, nom: true } },
  enseignant: { select: { id: true, nom: true, prenom: true } },
} satisfies Prisma.EnseignementSelect;

@Injectable()
export class EnseignementsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateEnseignementDto) {
    await this.ensureClasse(dto.classeId);
    await this.ensureMatiere(dto.matiereId);
    await this.ensureEnseignant(dto.enseignantId);

    try {
      return await this.prisma.enseignement.create({
        data: {
          classeId: dto.classeId,
          matiereId: dto.matiereId,
          enseignantId: dto.enseignantId,
          coefficient: dto.coefficient,
        },
        select: enseignementSelect,
      });
    } catch (error) {
      handleUnique(error, 'Cette matière est déjà affectée à cette classe');
    }
  }

  findAll({ classeId, matiereId, enseignantId }: QueryEnseignementsDto) {
    return this.prisma.enseignement.findMany({
      where: { classeId, matiereId, enseignantId },
      select: enseignementSelect,
      orderBy: [{ classe: { nom: 'asc' } }, { matiere: { nom: 'asc' } }],
    });
  }

  async findOne(id: number) {
    const enseignement = await this.prisma.enseignement.findUnique({
      where: { id },
      select: enseignementSelect,
    });
    if (!enseignement) throw new NotFoundException('Affectation introuvable');
    return enseignement;
  }

  async update(id: number, dto: UpdateEnseignementDto) {
    await this.findOne(id);
    if (dto.enseignantId !== undefined) {
      await this.ensureEnseignant(dto.enseignantId);
    }
    return this.prisma.enseignement.update({
      where: { id },
      data: {
        enseignantId: dto.enseignantId,
        coefficient: dto.coefficient,
      },
      select: enseignementSelect,
    });
  }

  async remove(id: number) {
    const enseignement = await this.prisma.enseignement.findUnique({
      where: { id },
      select: { _count: { select: { evaluations: true } } },
    });
    if (!enseignement) throw new NotFoundException('Affectation introuvable');

    if (enseignement._count.evaluations > 0) {
      throw new ConflictException('Des évaluations sont liées à cette affectation');
    }
    await this.prisma.enseignement.delete({ where: { id } });
  }

  private async ensureClasse(id: number) {
    const count = await this.prisma.classe.count({ where: { id } });
    if (!count) throw new NotFoundException('Classe introuvable');
  }

  private async ensureMatiere(id: number) {
    const count = await this.prisma.matiere.count({ where: { id } });
    if (!count) throw new NotFoundException('Matière introuvable');
  }

  private async ensureEnseignant(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { role: true },
    });
    if (!user) throw new NotFoundException('Enseignant introuvable');
    if (user.role !== Role.ENSEIGNANT) {
      throw new BadRequestException(`L'utilisateur ${id} n'est pas un enseignant`);
    }
  }
}
