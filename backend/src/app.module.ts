import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import jwtConfig from './config/jwt.config.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AppController } from './app.controller.js';
import { NotesModule } from './notes/notes.module.js';
import { AuthentificationModule } from './Authentification/authentification.module.js';
import { EvaluationsModule } from './evaluations/evaluations.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [jwtConfig],
    }),
    PrismaModule,
    AuthentificationModule,
    EvaluationsModule,
    NotesModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
