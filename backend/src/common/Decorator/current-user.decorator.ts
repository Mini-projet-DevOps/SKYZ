import {
  createParamDecorator,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';

export const CurrentUserId = createParamDecorator(
  (_: unknown, context: ExecutionContext): number => {
    const { user } = context
      .switchToHttp()
      .getRequest<{
        user?: {
          userId?: number | string;
          sub?: number | string;
          id?: number | string;
        };
      }>();

    const id = Number(user?.userId ?? user?.sub ?? user?.id);

    if (!Number.isInteger(id) || id <= 0) {
      throw new UnauthorizedException('Utilisateur non authentifié');
    }

    return id;
  },
);