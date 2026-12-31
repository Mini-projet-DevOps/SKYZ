import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { handleUnique } from '../../common/utils/prisma-error.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateClasseDto } from './dto/create-classe.dto.js';
import { UpdateClasseDto } from './dto/update-classe.dto.js';

const DUPLICATE = 'Une classe porte déjà ce nom';

@Injectable()
export class ClassesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateClasseDto) {
    try {
      return await this.prisma.classe.create({
        data: { nom: dto.nom, niveau: dto.niveau },
      });
    } catch (error) {
      handleUnique(error, DUPLICATE);
    }
  }

  findAll() {
    return this.prisma.classe.findMany({
      include: { _count: { select: { eleves: true, enseignements: true } } },
      orderBy: [{ niveau: 'asc' }, { nom: 'asc' }],
    });
  }

  async findOne(id: number) {
    const classe = await this.prisma.classe.findUnique({
      where: { id },
      include: {
        eleves: {
          select: { id: true, nom: true, prenom: true, email: true },
          orderBy: [{ nom: 'asc' }, { prenom: 'asc' }],
        },
        enseignements: {
          select: {
            id: true,
            coefficient: true,
            matiere: { select: { id: true, nom: true } },
            enseignant: { select: { id: true, nom: true, prenom: true } },
          },
        },
      },
    });
    if (!classe) throw new NotFoundException('Classe introuvable');
    return classe;
  }

  async update(id: number, dto: UpdateClasseDto) {
    await this.findOne(id);
    try {
      return await this.prisma.classe.update({
        where: { id },
        data: { nom: dto.nom, niveau: dto.niveau },
      });
    } catch (error) {
      handleUnique(error, DUPLICATE);
    }
  }

  async remove(id: number) {
    const classe = await this.prisma.classe.findUnique({
      where: { id },
      select: {
        _count: {
          select: { eleves: true, enseignements: true, bulletins: true },
        },
      },
    });
    if (!classe) throw new NotFoundException('Classe introuvable');

    const { eleves, enseignements, bulletins } = classe._count;
    if (eleves + enseignements + bulletins > 0) {
      throw new ConflictException(
        'Suppression impossible : des élèves, affectations ou bulletins sont liés à cette classe',
      );
    }
    await this.prisma.classe.delete({ where: { id } });
  }
}
