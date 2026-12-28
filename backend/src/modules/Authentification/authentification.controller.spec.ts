import { UnauthorizedException } from '@nestjs/common';
import { vi } from 'vitest';
import { AuthentificationController } from './authentification.controller.js';

vi.mock('./authentification.service', () => ({
  AuthentificationService: class {},
}));
vi.mock('../../common/utils/Auth.helper', () => ({ AuthHelper: class {} }));

const session = {
  user: { prenom: 'Amine', nom: 'Test', role: 'ELEVE' },
  accessToken: 'access',
  refreshToken: 'refresh',
};

describe('AuthentificationController', () => {
  const service = {
    login: vi
      .fn<() => Promise<typeof session>>()
      .mockResolvedValue(session),
    handleRefreshToken: vi
      .fn<(token: string) => Promise<typeof session>>()
      .mockResolvedValue(session),
    removeRefreshToken: vi.fn(),
  };
  const helper = {
    sendToken: vi.fn(),
    getCookieOptions: vi.fn().mockReturnValue({ httpOnly: true }),
  };
  const controller = new AuthentificationController(
    service as never,
    helper as never,
  );
  const res = { clearCookie: vi.fn() } as never;
  const req = { cookies: { refreshToken: 'old' } } as never;
  const empty = { cookies: {} } as never;

  beforeEach(() => vi.clearAllMocks());

  it('login : envoie les tokens', async () => {
    await controller.login({ email: 'a@test.com', password: 'x' }, res);
    expect(helper.sendToken).toHaveBeenCalledWith(
      res,
      expect.objectContaining({ username: 'Amine Test', role: 'ELEVE' }),
    );
  });

  it('refresh : renvoie le nouveau token', async () => {
    await controller.refreshToken(req, res);
    expect(service.handleRefreshToken).toHaveBeenCalledWith('old');
    expect(helper.sendToken).toHaveBeenCalled();
  });

  it('logout : révoque le token', async () => {
    await controller.logout(req, res);
    expect(service.removeRefreshToken).toHaveBeenCalledWith('old');
  });

  it('refuse l’absence de cookie', async () => {
    await expect(controller.logout(empty, res)).rejects.toThrow(
      UnauthorizedException,
    );
    await expect(controller.refreshToken(empty, res)).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
