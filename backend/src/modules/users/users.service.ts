import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import bcrypt from 'bcrypt';
import { Prisma } from '../../generated/prisma/client.js';
import { Role } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { QueryUsersDto } from './dto/query-users.dto.js';
import { UpdateProfileDto, UpdateUserDto } from './dto/update-user.dto.js';
import { ChangePasswordDto } from './dto/user-actions.dto.js';

const SALT_ROUNDS = 12;

/** Liste blanche : motDePasse et refreshToken ne sortent jamais. */
const userSelect = {
  id: true,
  email: true,
  nom: true,
  prenom: true,
  role: true,
  createdAt: true,
  classe: { select: { id: true, nom: true, niveau: true } },
} satisfies Prisma.UserSelect;

const childSelect = {
  id: true,
  nom: true,
  prenom: true,
  classe: { select: { id: true, nom: true, niveau: true } },
} satisfies Prisma.UserSelect;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  // ───── Profil connecté ─────

  async getProfile(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        ...userSelect,
        enfants: { select: childSelect },
        parents: { select: { id: true, nom: true, prenom: true, email: true } },
        enseignements: {
          select: {
            id: true,
            coefficient: true,
            classe: { select: { id: true, nom: true } },
            matiere: { select: { id: true, nom: true } },
          },
        },
      },
    });
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    return user;
  }

  async updateProfile(id: number, dto: UpdateProfileDto) {
    await this.findOne(id);
    return this.prisma.user.update({
      where: { id },
      data: { nom: dto.nom, prenom: dto.prenom },
      select: userSelect,
    });
  }

  async changePassword(id: number, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { motDePasse: true },
    });
    if (!user) throw new NotFoundException('Utilisateur introuvable');

    if (!(await bcrypt.compare(dto.ancienMotDePasse, user.motDePasse))) {
      throw new BadRequestException('Ancien mot de passe incorrect');
    }
    if (dto.ancienMotDePasse === dto.nouveauMotDePasse) {
      throw new BadRequestException('Le nouveau mot de passe doit être différent');
    }
    await this.setPassword(id, dto.nouveauMotDePasse);
  }

  // ───── Administration ─────

  async create(dto: CreateUserDto) {
    const role = dto.role ?? Role.ELEVE;
    if (dto.classeId !== undefined) {
      if (role !== Role.ELEVE) {
        throw new BadRequestException('Seul un élève peut avoir une classe');
      }
      await this.ensureClasse(dto.classeId);
    }

    try {
      return await this.prisma.user.create({
        data: {
          email: dto.email,
          motDePasse: await bcrypt.hash(dto.motDePasse, SALT_ROUNDS),
          nom: dto.nom,
          prenom: dto.prenom,
          role,
          classeId: dto.classeId,
        },
        select: userSelect,
      });
    } catch (error) {
      this.handleUniqueEmail(error);
    }
  }

  async findAll({ page, limit, search, role, classeId, sortBy, order }: QueryUsersDto) {
    const where: Prisma.UserWhereInput = {
      role,
      classeId,
      ...(search && {
        OR: (['nom', 'prenom', 'email'] as const).map((field) => ({
          [field]: { contains: search, mode: 'insensitive' as const },
        })),
      }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        select: userSelect,
        orderBy: [{ [sortBy]: order }, { id: order }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async getStats() {
    const groups = await this.prisma.user.groupBy({
      by: ['role'],
      _count: { _all: true },
    });

    const parRole = Object.fromEntries(
      Object.values(Role).map((role) => [
        role,
        groups.find((g) => g.role === role)?._count._all ?? 0,
      ]),
    );
    const total = groups.reduce((sum, g) => sum + g._count._all, 0);

    return { total, parRole };
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: userSelect,
    });
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    return user;
  }

  async update(id: number, dto: UpdateUserDto) {
    await this.findOne(id);
    try {
      return await this.prisma.user.update({
        where: { id },
        data: { nom: dto.nom, prenom: dto.prenom, email: dto.email },
        select: userSelect,
      });
    } catch (error) {
      this.handleUniqueEmail(error);
    }
  }

  async changeRole(actorId: number, id: number, role: Role) {
    this.forbidSelf(actorId, id, 'modifier votre propre rôle');
    const user = await this.findWithUsage(id);
    if (user.role === role) return this.findOne(id);

    if (user.role === Role.ENSEIGNANT && user._count.enseignements > 0) {
      throw new ConflictException("Réaffectez d'abord les enseignements de cet enseignant");
    }
    if (user.role === Role.ELEVE && user._count.notes + user._count.bulletins > 0) {
      throw new ConflictException('Cet élève possède des notes ou des bulletins');
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        role,
        refreshToken: null,
        // Nettoyage des liens devenus incohérents
        ...(user.role === Role.ELEVE && { classeId: null, parents: { set: [] } }),
        ...(user.role === Role.PARENT && { enfants: { set: [] } }),
      },
      select: userSelect,
    });
  }

  async resetPassword(id: number, motDePasse: string) {
    await this.findOne(id);
    await this.setPassword(id, motDePasse);
  }

  async revokeSession(id: number) {
    await this.findOne(id);
    await this.prisma.user.update({
      where: { id },
      data: { refreshToken: null },
    });
  }

  async remove(actorId: number, id: number) {
    this.forbidSelf(actorId, id, 'supprimer votre propre compte');
    const { _count } = await this.findWithUsage(id);

    if (_count.enseignements + _count.notes + _count.bulletins > 0) {
      throw new ConflictException(
        'Suppression impossible : des enseignements, notes ou bulletins sont liés à ce compte',
      );
    }
    await this.prisma.user.delete({ where: { id } });
  }

  async assignClasse(id: number, classeId: number | null) {
    await this.ensureRole(id, Role.ELEVE);
    if (classeId !== null) await this.ensureClasse(classeId);

    return this.prisma.user.update({
      where: { id },
      data: { classeId },
      select: userSelect,
    });
  }

  // ───── Liens parent ↔ enfants ─────

  async findChildren(parentId: number) {
    await this.ensureRole(parentId, Role.PARENT);
    return this.prisma.user.findMany({
      where: { parents: { some: { id: parentId } } },
      select: childSelect,
      orderBy: { prenom: 'asc' },
    });
  }

  async linkChild(parentId: number, enfantId: number) {
    await this.ensureRole(parentId, Role.PARENT);
    await this.ensureRole(enfantId, Role.ELEVE);
    await this.prisma.user.update({
      where: { id: parentId },
      data: { enfants: { connect: { id: enfantId } } },
    });
    return this.findChildren(parentId);
  }

  async unlinkChild(parentId: number, enfantId: number) {
    await this.ensureRole(parentId, Role.PARENT);
    await this.prisma.user.update({
      where: { id: parentId },
      data: { enfants: { disconnect: { id: enfantId } } },
    });
  }

  // ───── Helpers ─────

  private async setPassword(id: number, motDePasse: string) {
    await this.prisma.user.update({
      where: { id },
      data: {
        motDePasse: await bcrypt.hash(motDePasse, SALT_ROUNDS),
        refreshToken: null, // invalide le refresh token actif
      },
    });
  }

  private async findWithUsage(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        role: true,
        _count: { select: { enseignements: true, notes: true, bulletins: true } },
      },
    });
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    return user;
  }

  private async ensureRole(id: number, role: Role) {
    const user = await this.findOne(id);
    if (user.role !== role) {
      throw new BadRequestException(`L'utilisateur ${id} n'a pas le rôle ${role}`);
    }
  }

  private async ensureClasse(id: number) {
    const count = await this.prisma.classe.count({ where: { id } });
    if (!count) throw new NotFoundException('Classe introuvable');
  }

  private forbidSelf(actorId: number, targetId: number, action: string) {
    if (actorId === targetId) {
      throw new BadRequestException(`Vous ne pouvez pas ${action}`);
    }
  }

  private handleUniqueEmail(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException('Cet email est déjà utilisé');
    }
    throw error;
  }
}
