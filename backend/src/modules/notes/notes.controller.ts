import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { Request } from 'express';

import { NotesService } from './notes.service.js';
import { CreateNoteDto } from './dto/create-note.dto.js';
import { UpdateNoteDto } from './dto/update-note.dto.js';
import { EnregistrerNotesDto } from './dto/enregistrer-notes.dto.js';
import { JwtPayload } from '../../common/utils/token.helper.js';

interface RequestAvecUtilisateur extends Request {
  user: JwtPayload;
}

@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  // POST /notes : créer une note
  @Post()
  creerNote(@Req() req: RequestAvecUtilisateur, @Body() dto: CreateNoteDto) {
    return this.notesService.creerNote(req.user.userId, dto);
  }

  // PATCH /notes/:id : modifier une note
  @Patch(':id')
  modifierNote(
    @Req() req: RequestAvecUtilisateur,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateNoteDto,
  ) {
    return this.notesService.modifierNote(req.user.userId, id, dto);
  }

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
