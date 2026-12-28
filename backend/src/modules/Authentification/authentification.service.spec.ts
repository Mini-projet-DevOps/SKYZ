import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HashHelper } from '../../common/utils/hash.helper.js';
import { TokenHelper } from '../../common/utils/token.helper.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuthentificationService, hashToken } from './authentification.service.js';

vi.mock('../../prisma/prisma.service.js', () => ({
  PrismaService: class {},
}));
vi.mock('../../common/utils/hash.helper.js', () => ({
  HashHelper: { comparePassword: vi.fn() },
}));
vi.mock('../../common/utils/token.helper.js', () => ({
  TokenHelper: {
    verifyRefreshToken: vi.fn(),
    generateAccessToken: vi.fn(),
    generateRefreshToken: vi.fn(),
  },
}));

const prisma = {
  user: { findUnique: vi.fn(), update: vi.fn(), updateMany: vi.fn() },
};
const user = {
  id: 1,
  email: 'a@test.com',
  motDePasse: 'hashed',
  role: 'ELEVE',
  refreshToken: hashToken('old'),
};
const dto = { email: 'a@test.com', password: 'secret' };

describe('AuthentificationService', () => {
  let service: AuthentificationService;

  beforeEach(async () => {
    vi.resetAllMocks();
    vi.mocked(TokenHelper.generateAccessToken).mockReturnValue('access');
    vi.mocked(TokenHelper.generateRefreshToken).mockReturnValue('refresh');
    vi.mocked(TokenHelper.verifyRefreshToken).mockReturnValue({ userId: 1 } as never);

    const module = await Test.createTestingModule({
      providers: [
        AuthentificationService,
        { provide: PrismaService, useValue: prisma },
        { provide: ConfigService, useValue: {} },
      ],
    }).compile();
    service = module.get(AuthentificationService);
  });

  it('login : retourne les tokens et stocke l’empreinte', async () => {
    prisma.user.findUnique.mockResolvedValue(user);
    vi.mocked(HashHelper.comparePassword).mockResolvedValue(true);

    await expect(service.login(dto)).resolves.toMatchObject({
      accessToken: 'access',
      refreshToken: 'refresh',
    });
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { refreshToken: hashToken('refresh') },
    });
  });

  it('login : refuse un email inconnu', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
  });

  it('login : refuse un mauvais mot de passe', async () => {
    prisma.user.findUnique.mockResolvedValue(user);
    vi.mocked(HashHelper.comparePassword).mockResolvedValue(false);
    await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('refresh : effectue la rotation', async () => {
    prisma.user.findUnique.mockResolvedValue(user);
    prisma.user.updateMany.mockResolvedValue({ count: 1 });
    await expect(service.handleRefreshToken('old')).resolves.toMatchObject({
      refreshToken: 'refresh',
    });
  });

  it('refresh : refuse un token révoqué', async () => {
    prisma.user.findUnique.mockResolvedValue({ ...user, refreshToken: null });
    await expect(service.handleRefreshToken('old')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('refresh : refuse un token invalide ou expiré', async () => {
    vi.mocked(TokenHelper.verifyRefreshToken).mockImplementation(() => {
      throw new Error('jwt expired');
    });
    await expect(service.handleRefreshToken('x')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('logout : efface l’empreinte en base', async () => {
    await service.removeRefreshToken('old');
    expect(prisma.user.updateMany).toHaveBeenCalledWith({
      where: { refreshToken: hashToken('old') },
      data: { refreshToken: null },
    });
  });
});
