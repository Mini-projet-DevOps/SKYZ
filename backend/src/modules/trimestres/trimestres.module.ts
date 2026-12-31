import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { TrimestresController } from './trimestres.controller.js';
import { TrimestresService } from './trimestres.service.js';

@Module({
  controllers: [TrimestresController],
  providers: [TrimestresService, PrismaService],
  exports: [TrimestresService],
})
export class TrimestresModule {}
