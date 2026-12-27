import { UnauthorizedException } from '@nestjs/common';
import { jest } from '@jest/globals';
import { AuthentificationController } from './authentification.controller.js';

jest.mock('./authentification.service', () => ({
  AuthentificationService: class {},
}));
jest.mock('../../common/utils/Auth.helper', () => ({ AuthHelper: class {} }));

const session = {
  user: { prenom: 'Amine', nom: 'Test', role: 'ELEVE' },
  accessToken: 'access',
  refreshToken: 'refresh',
};

describe('AuthentificationController', () => {
  const service = {
    login: jest
      .fn<() => Promise<typeof session>>()
      .mockResolvedValue(session),
    handleRefreshToken: jest
      .fn<(token: string) => Promise<typeof session>>()
      .mockResolvedValue(session),
    removeRefreshToken: jest.fn(),
  };
  const helper = {
    sendToken: jest.fn(),
    getCookieOptions: jest.fn().mockReturnValue({ httpOnly: true }),
  };
  const controller = new AuthentificationController(
    service as never,
    helper as never,
  );
  const res = { clearCookie: jest.fn() } as never;
  const req = { cookies: { refreshToken: 'old' } } as never;
  const empty = { cookies: {} } as never;

  beforeEach(() => jest.clearAllMocks());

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
