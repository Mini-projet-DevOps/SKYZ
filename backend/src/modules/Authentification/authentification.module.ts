import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthHelper } from '../../common/utils/Auth.helper.js';
import { PrismaModule } from '../../prisma/prisma.module.js';
import { AuthentificationController } from './authentification.controller.js';
import { AuthentificationService } from './authentification.service.js';

@Module({
  imports: [ConfigModule, PrismaModule],
  controllers: [AuthentificationController],
  providers: [AuthentificationService, AuthHelper],
  exports: [AuthentificationService],
})
export class AuthentificationModule {}
