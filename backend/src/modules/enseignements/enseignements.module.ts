import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { EnseignementsController } from './enseignements.controller.js';
import { EnseignementsService } from './enseignements.service.js';

@Module({
  controllers: [EnseignementsController],
  providers: [EnseignementsService, PrismaService],
  exports: [EnseignementsService],
})
export class EnseignementsModule {}
