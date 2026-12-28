import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthHelper } from '../../common/utils/Auth.helper.js';
import { AuthentificationService } from './authentification.service.js';
import { LoginDto } from './dto/login.dto.js';

type Session = Awaited<ReturnType<AuthentificationService['login']>>;

@Controller('api/auth')
export class AuthentificationController {
  constructor(
    private readonly authentificationService: AuthentificationService,
    private readonly authHelper: AuthHelper,
  ) {}

  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const session = await this.authentificationService.login(loginDto);
    return this.send(res, session);
  }

  @Post('logout')
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = this.readCookie(req);
    await this.authentificationService.removeRefreshToken(refreshToken);
    res.clearCookie('refreshToken', this.authHelper.getCookieOptions());
    return { message: 'Logged out successfully' };
  }

  @Get('refreshToken')
  async refreshToken(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const session = await this.authentificationService.handleRefreshToken(
      this.readCookie(req),
    );
    // Renvoie aussi le nouveau cookie, indispensable avec la rotation
    return this.send(res, session);
  }

  private readCookie(req: Request): string {
    const token = req.cookies?.refreshToken as string | undefined;
    if (!token) {
      throw new UnauthorizedException('Refresh token manquant');
    }
    return token;
  }

  private send(res: Response, { user, accessToken, refreshToken }: Session) {
    return this.authHelper.sendToken(res, {
      accessToken,
      refreshToken,
      username: `${user.prenom} ${user.nom}`,
      role: user.role,
      isVerified: true, // pas de vérification OTP dans ce schéma
    });
  }
}
