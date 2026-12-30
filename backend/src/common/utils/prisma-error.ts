import { ConflictException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';

/** Transforme une violation d'unicité Prisma (P2002) en 409. */
export function handleUnique(error: unknown, message: string): never {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    throw new ConflictException(message);
  }
  throw error;
}
