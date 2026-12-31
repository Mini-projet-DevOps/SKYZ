import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { Roles } from '../../common/Decorator/roles.decorator.js';
import { JwtGuard } from '../../common/Guard/jwt.guard.js';
import { RolesGuard } from '../../common/Guard/roles.guard.js';
import { Role } from '../../generated/prisma/enums.js';
import { CreateEnseignementDto } from './dto/create-enseignement.dto.js';
import { QueryEnseignementsDto } from './dto/query-enseignements.dto.js';
import { UpdateEnseignementDto } from './dto/update-enseignement.dto.js';
import { EnseignementsService } from './enseignements.service.js';

@Controller('enseignements')
@UseGuards(JwtGuard, RolesGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class EnseignementsController {
  constructor(private readonly enseignementsService: EnseignementsService) {}

  @Post()
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateEnseignementDto) {
    return this.enseignementsService.create(dto);
  }

  @Get()
  @Roles(Role.ADMIN, Role.DIRECTION)
  findAll(@Query() query: QueryEnseignementsDto) {
    return this.enseignementsService.findAll(query);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.DIRECTION)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.enseignementsService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEnseignementDto) {
    return this.enseignementsService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.enseignementsService.remove(id);
  }
}
