/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
import { Injectable, Res } from '@nestjs/common';
import type { Response } from 'express';

@Injectable()
export class AuthHelper {
  sendToken(
    @Res({ passthrough: true }) res: Response,
    payload: {
      accessToken: string;
      refreshToken: string;
      username: string;
      role: string;
      isVerified: boolean;
    },
  ) {
    const { accessToken, refreshToken, username, role, isVerified } = payload;

    const isProduction = process.env.NODE_ENV === 'production';

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax', // 'none' SEULEMENT si secure=true
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });

    // Retour JSON
    return {
      token: accessToken,
      username,
      role,
      isVerified,
    };
  }

  // Helper centralisé pour les options du cookie (DRY)
  getCookieOptions() {
    const isProduction = process.env.NODE_ENV === 'production';
    return {
      httpOnly: true,
      secure: isProduction,
      sameSite: (isProduction ? 'none' : 'lax') as 'none' | 'lax',
      path: '/',
    };
  }
}
