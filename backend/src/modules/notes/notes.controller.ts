import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';

import { NotesService } from './notes.service.js';
import { EnregistrerNotesDto } from './dto/enregistrer-notes.dto.js';
import { JwtPayload } from '../../common/utils/token.helper.js';
import { JwtGuard } from '../../common/Guard/jwt.guard.js';
import { RolesGuard } from '../../common/Guard/roles.guard.js';
import { Roles } from '../../common/Decorator/roles.decorator.js';

interface RequestAvecUtilisateur extends Request {
  user: JwtPayload;
}

@UseGuards(JwtGuard, RolesGuard)
@Roles('ENSEIGNANT')
@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  // GET /notes/classes-matieres
  @Get('classes-matieres')
  getClassesEtMatieres(@Req() req: RequestAvecUtilisateur) {
    return this.notesService.getClassesEtMatieresByEnseignant(req.user.userId);
  }

  // GET /notes/evaluations/:evaluationId/notes
  // Déclarée AVANT la route à deux paramètres, sinon "notes" est lu comme un trimestreId
  @Get('evaluations/:evaluationId/notes')
  getNotesByEvaluation(
    @Req() req: RequestAvecUtilisateur,
    @Param('evaluationId', ParseIntPipe) evaluationId: number,
  ) {
    return this.notesService.getNotesByEvaluation(
      evaluationId,
      req.user.userId,
    );
  }

  // GET /notes/evaluations/:enseignementId/:trimestreId
  @Get('evaluations/:enseignementId/:trimestreId')
  getEvaluations(
    @Req() req: RequestAvecUtilisateur,
    @Param('enseignementId', ParseIntPipe) enseignementId: number,
    @Param('trimestreId', ParseIntPipe) trimestreId: number,
  ) {
    return this.notesService.getEvaluationByClasseEtMatiere(
      req.user.userId,
      enseignementId,
      trimestreId,
    );
  }

  // GET /notes/classes/:classeId/eleves
  @Get('classes/:classeId/eleves')
  getElevesByClasse(
    @Req() req: RequestAvecUtilisateur,
    @Param('classeId', ParseIntPipe) classeId: number,
  ) {
    return this.notesService.getElevesByClasse(classeId, req.user.userId);
  }

  // POST /notes/enregistrer
  @Post('enregistrer')
  enregistrerNotes(
    @Req() req: RequestAvecUtilisateur,
    @Body() dto: EnregistrerNotesDto,
  ) {
    return this.notesService.enregistrerNotes(req.user.userId, dto);
  }
}
