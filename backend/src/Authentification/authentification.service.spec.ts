import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { HashHelper } from '../common/utils/hash.helper';
import { TokenHelper } from '../common/utils/token.helper';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthentificationService, hashToken } from './authentification.service';

jest.mock('../../prisma/prisma.service', () => ({
  PrismaService: class {},
}));
jest.mock('../../common/utils/hash.helper', () => ({
  HashHelper: { comparePassword: jest.fn() },
}));
jest.mock('../../common/utils/token.helper', () => ({
  TokenHelper: {
    verifyRefreshToken: jest.fn(),
    generateAccessToken: jest.fn(),
    generateRefreshToken: jest.fn(),
  },
}));

const prisma = {
  user: { findUnique: jest.fn(), update: jest.fn(), updateMany: jest.fn() },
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
    jest.resetAllMocks();
    jest.mocked(TokenHelper.generateAccessToken).mockReturnValue('access');
    jest.mocked(TokenHelper.generateRefreshToken).mockReturnValue('refresh');
    jest.mocked(TokenHelper.verifyRefreshToken).mockReturnValue({ userId: 1 } as never);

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
    jest.mocked(HashHelper.comparePassword).mockResolvedValue(true);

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
    jest.mocked(HashHelper.comparePassword).mockResolvedValue(false);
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
    jest.mocked(TokenHelper.verifyRefreshToken).mockImplementation(() => {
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
