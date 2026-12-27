import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { EvaluationsService } from './evaluations.service.js';
import { CreateEvaluationDto } from './dto/create-evaluation.dto.js';

@ApiTags('Evaluations (Direction)')
@Controller('evaluations')
export class EvaluationsController {
  constructor(private readonly evaluationsService: EvaluationsService) {}

  @Post()
  @ApiOperation({ summary: 'Planifier une nouvelle évaluation (vérifie maxEvaluationsParJour)' })
  create(@Body() dto: CreateEvaluationDto) {
    return this.evaluationsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lister les évaluations planifiées (filtrable par classe)' })
  @ApiQuery({ name: 'classeId', required: false, type: Number })
  findAll(@Query('classeId') classeId?: string) {
    return this.evaluationsService.findAll(classeId ? Number(classeId) : undefined);
  }

  @Patch('trimestre/:id/quota')
  @ApiOperation({ summary: 'Modifier le nombre maximal d’évaluations par jour d’un trimestre' })
  updateQuota(
    @Param('id', ParseIntPipe) id: number,
    @Body('maxEvaluationsParJour', ParseIntPipe) max: number,
  ) {
    return this.evaluationsService.updateQuotaTrimestre(id, max);
  }

  @Get('enseignements')
  @ApiOperation({ summary: 'Lister les enseignements (Classe + Matière + Coefficient) pour la planification' })
  findEnseignements() {
    return this.evaluationsService.findEnseignements();
  }


  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer une évaluation planifiée' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.evaluationsService.remove(id);
  }
}