import { Controller, Get, Param, ParseIntPipe, Query, StreamableFile, UseGuards } from '@nestjs/common';
import { CurrentUserId } from '../common/Decorator/current-user.decorator.js';
import { Roles } from '../common/Decorator/roles.decorator.js';
import { JwtGuard } from '../common/Guard/jwt.guard.js';
import { RolesGuard } from '../common/Guard/roles.guard.js';
import { Role } from '../generated/prisma/enums.js';
import { BulletinsService } from './bulletins.service.js';

// Le contrôle fin (« ce parent a-t-il cet enfant ? ») est fait dans BulletinsService.
const ROLES_AUTORISES = [Role.PARENT, Role.ELEVE, Role.DIRECTION, Role.ADMIN];

@Controller('bulletins')
@UseGuards(JwtGuard, RolesGuard)
export class BulletinsController {
  constructor(private readonly bulletins: BulletinsService) {}

  // Les routes fixes sont déclarées AVANT « :eleveId », sinon « trimestres » serait pris pour un identifiant.
  @Get('trimestres')
  @Roles(...ROLES_AUTORISES)
  trimestres() {
    return this.bulletins.listerTrimestres();
  }

  @Get('enfants')
  @Roles(...ROLES_AUTORISES)
  enfants(@CurrentUserId() utilisateurId: number) {
    return this.bulletins.listerEnfants(utilisateurId);
  }

  @Get(':eleveId')
  @Roles(...ROLES_AUTORISES)
  bulletin(
    @CurrentUserId() utilisateurId: number,
    @Param('eleveId', ParseIntPipe) eleveId: number,
    @Query('trimestreId', ParseIntPipe) trimestreId: number,
  ) {
    return this.bulletins.obtenirBulletin(utilisateurId, eleveId, trimestreId);
  }

  @Get(':eleveId/pdf')
  @Roles(...ROLES_AUTORISES)
  async pdf(
    @CurrentUserId() utilisateurId: number,
    @Param('eleveId', ParseIntPipe) eleveId: number,
    @Query('trimestreId', ParseIntPipe) trimestreId: number,
  ) {
    const pdf = await this.bulletins.genererPdf(utilisateurId, eleveId, trimestreId);
    return new StreamableFile(pdf, {
      type: 'application/pdf',
      disposition: `attachment; filename="bulletin-${eleveId}-t${trimestreId}.pdf"`,
    });
  }
}
