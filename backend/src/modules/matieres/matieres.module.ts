import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { MatieresController } from './matieres.controller.js';
import { MatieresService } from './matieres.service.js';

@Module({
  controllers: [MatieresController],
  providers: [MatieresService, PrismaService],
  exports: [MatieresService],
})
export class MatieresModule {}
