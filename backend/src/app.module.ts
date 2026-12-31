import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import jwtConfig from './config/jwt.config.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AppController } from './app.controller.js';
import { NotesModule } from './modules/notes/notes.module.js';
import { AuthentificationModule } from './modules/Authentification/authentification.module.js';
import { EvaluationsModule } from './modules/evaluations/evaluations.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { MatieresModule } from './modules/matieres/matieres.module.js';
import { TrimestresModule } from './modules/trimestres/trimestres.module.js';
import { EnseignementsModule } from './modules/enseignements/enseignements.module.js';
import {  ClassesModule } from './modules/classes/classes.module.js';
import {  StatsModule } from './modules/stats/stats.module.js';
import { BulletinsModule } from './bulletins/bulletins.module.js';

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
    UsersModule,
    MatieresModule,
    TrimestresModule,
    EnseignementsModule,
    ClassesModule,
    StatsModule,
    BulletinsModule,
  ],
  controllers: [AppController],
})
export class AppModule { }
