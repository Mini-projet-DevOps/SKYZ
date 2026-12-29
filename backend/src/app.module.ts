import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import jwtConfig from './config/jwt.config.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AppController } from './app.controller.js';
import { NotesModule } from './notes/notes.module.js';
import { AuthentificationModule } from './Authentification/authentification.module.js';
import { EvaluationsModule } from './evaluations/evaluations.module.js';
import { AuthentificationModule } from './modules/Authentification/authentification.module.js';
import { EvaluationsModule } from './modules/evaluations/evaluations.module.js';
import  {UsersModule} from './modules/users/users.module.js'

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
    UsersModule
  ],
  controllers: [AppController],
})
export class AppModule {}
