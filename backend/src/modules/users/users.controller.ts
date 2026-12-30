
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

import { CurrentUserId } from '../../common/Decorator/current-user.decorator.js';
import { Roles } from '../../common/Decorator/roles.decorator.js';
import { JwtGuard } from '../../common/Guard/jwt.guard.js';
import { RolesGuard } from '../../common/Guard/roles.guard.js';
import { Role } from '../../generated/prisma/enums.js';

import { CreateUserDto } from './dto/create-user.dto.js';
import { QueryUsersDto } from './dto/query-users.dto.js';
import { UpdateProfileDto, UpdateUserDto } from './dto/update-user.dto.js';
import {
  AssignClasseDto,
  ChangePasswordDto,
  ChangeRoleDto,
  LinkChildDto,
  ResetPasswordDto,
} from './dto/user-actions.dto.js';

import { UsersService } from './users.service.js';

const AnyRole = () => Roles(...Object.values(Role));

@Controller('users')
@UseGuards(JwtGuard, RolesGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // ==========================================
  // ROUTES ACCESSIBLES À TOUS LES UTILISATEURS
  // ==========================================

  @Get('me')
  @AnyRole()
  getProfile(@CurrentUserId() userId: number) {
    return this.usersService.getProfile(userId);
  }

  @Patch('me')
  @AnyRole()
  updateProfile(
    @CurrentUserId() userId: number,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(userId, dto);
  }

  @Patch('me/password')
  @AnyRole()
  @HttpCode(HttpStatus.NO_CONTENT)
  changePassword(
    @CurrentUserId() userId: number,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.usersService.changePassword(userId, dto);
  }

  /** Un parent ne voit que ses propres enfants (id tiré du token). */
  @Get('me/enfants')
  @Roles(Role.PARENT)
  findMyChildren(@CurrentUserId() userId: number) {
    return this.usersService.findChildren(userId);
  }

  // ==========================================
  // ROUTES ADMIN UNIQUEMENT
  // ==========================================

  @Get('stats')
  @Roles(Role.ADMIN)
  getStats() {
    return this.usersService.getStats();
  }

  @Post()
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get()
  @Roles(Role.ADMIN)
  findAll(@Query() query: QueryUsersDto) {
    return this.usersService.findAll(query);
  }

  @Get(':id')
  @Roles(Role.ADMIN)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserDto,
  ) {
    return this.usersService.update(id, dto);
  }

  @Patch(':id/role')
  @Roles(Role.ADMIN)
  changeRole(
    @CurrentUserId() actorId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChangeRoleDto,
  ) {
    return this.usersService.changeRole(actorId, id, dto.role);
  }

  @Patch(':id/password')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  resetPassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ResetPasswordDto,
  ) {
    return this.usersService.resetPassword(id, dto.nouveauMotDePasse);
  }

  @Patch(':id/classe')
  @Roles(Role.ADMIN)
  assignClasse(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignClasseDto,
  ) {
    return this.usersService.assignClasse(id, dto.classeId);
  }

  @Delete(':id/session')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  revokeSession(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.revokeSession(id);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @CurrentUserId() actorId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.usersService.remove(actorId, id);
  }

  // ==========================================
  // GESTION DES ENFANTS
  // ==========================================

  @Get(':id/enfants')
  @Roles(Role.ADMIN)
  findChildren(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findChildren(id);
  }

  @Post(':id/enfants')
  @Roles(Role.ADMIN)
  linkChild(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: LinkChildDto,
  ) {
    return this.usersService.linkChild(id, dto.enfantId);
  }

  @Delete(':id/enfants/:enfantId')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  unlinkChild(
    @Param('id', ParseIntPipe) id: number,
    @Param('enfantId', ParseIntPipe) enfantId: number,
  ) {
    return this.usersService.unlinkChild(id, enfantId);
  }
}
