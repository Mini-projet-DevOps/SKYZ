import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { handleUnique } from '../../common/utils/prisma-error.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateMatiereDto } from './dto/create-matiere.dto.js';
import { UpdateMatiereDto } from './dto/update-matiere.dto.js';

const DUPLICATE = 'Une matière porte déjà ce nom';

@Injectable()
export class MatieresService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateMatiereDto) {
    try {
      return await this.prisma.matiere.create({ data: { nom: dto.nom } });
    } catch (error) {
      handleUnique(error, DUPLICATE);
    }
  }

  findAll() {
    return this.prisma.matiere.findMany({
      include: { _count: { select: { enseignements: true } } },
      orderBy: { nom: 'asc' },
    });
  }

  async findOne(id: number) {
    const matiere = await this.prisma.matiere.findUnique({
      where: { id },
      include: { _count: { select: { enseignements: true } } },
    });
    if (!matiere) throw new NotFoundException('Matière introuvable');
    return matiere;
  }

  async update(id: number, dto: UpdateMatiereDto) {
    await this.findOne(id);
    try {
      return await this.prisma.matiere.update({
        where: { id },
        data: { nom: dto.nom },
      });
    } catch (error) {
      handleUnique(error, DUPLICATE);
    }
  }

  async remove(id: number) {
    const { _count } = await this.findOne(id);
    if (_count.enseignements > 0) {
      throw new ConflictException('Cette matière est affectée à des classes');
    }
    await this.prisma.matiere.delete({ where: { id } });
  }
}
