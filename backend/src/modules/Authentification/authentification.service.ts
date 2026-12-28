import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import { PrismaService } from '../../prisma/prisma.service.js';
import { HashHelper } from '../../common/utils/hash.helper.js';
import { TokenHelper } from '../../common/utils/token.helper.js';
import type { User } from '../../generated/prisma/client.js';
import { LoginDto } from './dto/login.dto.js';


// SHA-256 et non bcrypt : bcrypt ignore tout après 72 octets,
// or deux JWT du même utilisateur commencent de la même façon.
export const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');

@Injectable()
export class AuthentificationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async login({ email, password }: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email } });

    // Même message dans les deux cas : on ne révèle pas si l'email existe
    if (!user || !(await HashHelper.comparePassword(password, user.motDePasse))) {
      throw new UnauthorizedException('Email ou mot de passe incorrect ');
    }

    const tokens = this.generateTokens(user);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: hashToken(tokens.refreshToken) },
    });

    return { user, ...tokens };
  }

  async handleRefreshToken(refreshToken: string) {
    let userId: number;
    try {
      ({ userId } = TokenHelper.verifyRefreshToken(
        refreshToken,
        this.configService,
      ) as { userId: number });
    } catch {
      throw new UnauthorizedException(
        'Session expirée, veuillez vous reconnecter',
      );
    }

    const oldHash = hashToken(refreshToken);
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.refreshToken !== oldHash) {
      throw new UnauthorizedException('Refresh token révoqué');
    }

    const tokens = this.generateTokens(user);

    // La condition sur l'ancienne empreinte empêche deux rotations simultanées
    const { count } = await this.prisma.user.updateMany({
      where: { id: user.id, refreshToken: oldHash },
      data: { refreshToken: hashToken(tokens.refreshToken) },
    });
    if (count === 0) {
      throw new UnauthorizedException('Refresh token révoqué');
    }

    return { user, ...tokens };
  }

  async removeRefreshToken(refreshToken: string): Promise<void> {
    await this.prisma.user.updateMany({
      where: { refreshToken: hashToken(refreshToken) },
      data: { refreshToken: null },
    });
  }

  private generateTokens(user: User) {
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };
    return {
      accessToken: TokenHelper.generateAccessToken(payload, this.configService),
      refreshToken: TokenHelper.generateRefreshToken(
        payload,
        this.configService,
      ),
    };
  }
}
