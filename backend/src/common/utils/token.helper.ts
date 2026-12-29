import jwt, { type SignOptions } from 'jsonwebtoken';


import { ConfigService } from '@nestjs/config';
const { sign, verify } = jwt;
export interface JwtPayload {
  userId: number;
  email: string;
  role: string;
  exp?: number;
  iat?: number;
}

declare module 'express' {
  export interface Request {
    user?: JwtPayload; // payload de ton token
  }
}

export class TokenHelper {
  static generateAccessToken(payload: JwtPayload, config: ConfigService) {
    return sign(payload, config.get<string>('jwt.secret') || '', {
      expiresIn: config.get<string>('jwt.expiresIn'),
    } as SignOptions);
  }

  static generateRefreshToken(payload: JwtPayload, config: ConfigService) {
    return sign(payload, config.get<string>('jwt.refreshSecret') || '', {
      expiresIn: config.get<string>('jwt.refreshExpiresIn'),
    } as SignOptions);
  }

  static verifyAccessToken(token: string, config: ConfigService) {
    return verify(token, config.get<string>('jwt.secret') || '') as JwtPayload;
  }

  static verifyRefreshToken(token: string, config: ConfigService) {
    return verify(
      token,
      config.get<string>('jwt.refreshSecret') || '',
    ) as JwtPayload;
  }
}
