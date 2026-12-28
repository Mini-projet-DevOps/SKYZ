import {
  createParamDecorator,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';

/** Retourne l'id de l'utilisateur connecté (payload posé par JwtGuard). */
export const CurrentUserId = createParamDecorator(
  (_: unknown, context: ExecutionContext): number => {
    const { user } = context
      .switchToHttp()
      .getRequest<{ user?: { sub?: number | string; id?: number } }>();

    const id = Number(user?.sub ?? user?.id);
    if (!Number.isInteger(id)) {
      throw new UnauthorizedException('Utilisateur non authentifié');
    }
    return id;
  },
);
