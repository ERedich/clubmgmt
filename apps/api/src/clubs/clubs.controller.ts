import { Body, Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RequirePermission } from '../access/require-permission.decorator';
import { CurrentUser, type AuthUser } from '../auth/current-user.decorator';
import { ClubsService } from './clubs.service';
import { CreateClubDto } from './dto/create-club.dto';

@ApiTags('clubs')
@ApiBearerAuth()
@Controller('clubs')
export class ClubsController {
  constructor(private readonly clubs: ClubsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.clubs.list(user.id);
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() body: CreateClubDto) {
    return this.clubs.create(user.id, body.name);
  }

  @Get(':clubId')
  get(@CurrentUser() user: AuthUser, @Param('clubId', ParseUUIDPipe) clubId: string) {
    return this.clubs.get(user.id, clubId);
  }

  @RequirePermission('division.read')
  @Get(':clubId/divisions/:divisionId')
  getDivision(
    @Param('clubId', ParseUUIDPipe) clubId: string,
    @Param('divisionId', ParseUUIDPipe) divisionId: string,
  ) {
    return this.clubs.getDivision(clubId, divisionId);
  }

  @RequirePermission('team.read')
  @Get(':clubId/divisions/:divisionId/teams/:teamId')
  getTeam(
    @Param('clubId', ParseUUIDPipe) clubId: string,
    @Param('divisionId', ParseUUIDPipe) divisionId: string,
    @Param('teamId', ParseUUIDPipe) teamId: string,
  ) {
    return this.clubs.getTeam(clubId, divisionId, teamId);
  }

  @RequirePermission('member.read')
  @Get(':clubId/members/:memberId')
  getMember(
    @Param('clubId', ParseUUIDPipe) clubId: string,
    @Param('memberId', ParseUUIDPipe) memberId: string,
  ) {
    return this.clubs.getMember(clubId, memberId);
  }
}
