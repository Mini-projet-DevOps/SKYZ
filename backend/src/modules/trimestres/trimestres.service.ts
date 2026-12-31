import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateTrimestreDto } from './dto/create-trimestre.dto.js';
import { UpdateTrimestreDto } from './dto/update-trimestre.dto.js';

@Injectable()
export class TrimestresService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateTrimestreDto) {
    const dateDebut = new Date(dto.dateDebut);
    const dateFin = new Date(dto.dateFin);
    await this.ensureValidPeriod(dateDebut, dateFin);

    return this.prisma.trimestre.create({
      data: {
        nom: dto.nom,
        dateDebut,
        dateFin,
        maxEvaluationsParJour: dto.maxEvaluationsParJour,
      },
    });
  }

  findAll() {
    return this.prisma.trimestre.findMany({ orderBy: { dateDebut: 'desc' } });
  }

  async findOne(id: number) {
    const trimestre = await this.prisma.trimestre.findUnique({ where: { id } });
    if (!trimestre) throw new NotFoundException('Trimestre introuvable');
    return trimestre;
  }

  async update(id: number, dto: UpdateTrimestreDto) {
    const current = await this.findOne(id);
    const dateDebut = dto.dateDebut ? new Date(dto.dateDebut) : current.dateDebut;
    const dateFin = dto.dateFin ? new Date(dto.dateFin) : current.dateFin;
    await this.ensureValidPeriod(dateDebut, dateFin, id);

    return this.prisma.trimestre.update({
      where: { id },
      data: {
        nom: dto.nom,
        dateDebut,
        dateFin,
        maxEvaluationsParJour: dto.maxEvaluationsParJour,
      },
    });
  }

  async remove(id: number) {
    const trimestre = await this.prisma.trimestre.findUnique({
      where: { id },
      select: { _count: { select: { evaluations: true, bulletins: true } } },
    });
    if (!trimestre) throw new NotFoundException('Trimestre introuvable');

    if (trimestre._count.evaluations + trimestre._count.bulletins > 0) {
      throw new ConflictException(
        'Suppression impossible : des évaluations ou bulletins sont liés à ce trimestre',
      );
    }
    await this.prisma.trimestre.delete({ where: { id } });
  }

  private async ensureValidPeriod(debut: Date, fin: Date, excludeId?: number) {
    if (debut >= fin) {
      throw new BadRequestException('dateDebut doit précéder dateFin');
    }
    const overlap = await this.prisma.trimestre.findFirst({
      where: {
        ...(excludeId !== undefined && { id: { not: excludeId } }),
        dateDebut: { lte: fin },
        dateFin: { gte: debut },
      },
      select: { nom: true },
    });
    if (overlap) {
      throw new ConflictException(`La période chevauche « ${overlap.nom} »`);
    }
  }
}
