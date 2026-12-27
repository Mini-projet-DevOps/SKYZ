
import jwt from 'jsonwebtoken';
import type { SignOptions } from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';

export interface JwtPayload {
  userId: number;
  email: string;
  role: string;
  exp?: number;
  iat?: number;
}

declare module 'express' {
  export interface Request {
    user?: JwtPayload;
  }
}

export class TokenHelper {
  static generateAccessToken(payload: JwtPayload, config: ConfigService) {
    const secret = config.getOrThrow<string>('jwt.secret');
    const expiresIn = config.getOrThrow<string>('jwt.expiresIn');

    return jwt.sign(payload, secret, {
      expiresIn: expiresIn as SignOptions['expiresIn'],
    });
  }

  static generateRefreshToken(payload: JwtPayload, config: ConfigService) {
    const secret = config.getOrThrow<string>('jwt.refreshSecret');
    const expiresIn = config.getOrThrow<string>('jwt.refreshExpiresIn');

    return jwt.sign(payload, secret, {
      expiresIn: expiresIn as SignOptions['expiresIn'],
    });
  }

  static verifyAccessToken(token: string, config: ConfigService) {
    return jwt.verify(
      token,
      config.getOrThrow<string>('jwt.secret'),
    ) as JwtPayload;
  }

  static verifyRefreshToken(token: string, config: ConfigService) {
    return jwt.verify(
      token,
      config.getOrThrow<string>('jwt.refreshSecret'),
    ) as JwtPayload;
  }
}
