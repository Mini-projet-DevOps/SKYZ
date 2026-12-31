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
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { Roles } from '../../common/Decorator/roles.decorator.js';
import { JwtGuard } from '../../common/Guard/jwt.guard.js';
import { RolesGuard } from '../../common/Guard/roles.guard.js';
import { Role } from '../../generated/prisma/enums.js';
import { CreateTrimestreDto } from './dto/create-trimestre.dto.js';
import { UpdateTrimestreDto } from './dto/update-trimestre.dto.js';
import { TrimestresService } from './trimestres.service.js';

@Controller('trimestres')
@UseGuards(JwtGuard, RolesGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class TrimestresController {
  constructor(private readonly trimestresService: TrimestresService) {}

  @Post()
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateTrimestreDto) {
    return this.trimestresService.create(dto);
  }

  @Get()
  @Roles(Role.ADMIN, Role.DIRECTION, Role.ENSEIGNANT)
  findAll() {
    return this.trimestresService.findAll();
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.DIRECTION)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.trimestresService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTrimestreDto,
  ) {
    return this.trimestresService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.trimestresService.remove(id);
  }
}
