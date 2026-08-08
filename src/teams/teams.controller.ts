import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TeamsService } from './teams.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { CreateTeamDto, UpdateTeamDto } from './dto/team.dto';

@UseGuards(JwtAuthGuard)
@Controller()
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  // 1. Suggested Teams
  @Get(['teams', 'auth/teams'])
  async getSuggestedTeams(@GetUser() uid: string) {
    return this.teamsService.getSuggestedTeams(uid);
  }

  // 2. My Teams
  @Get(['teams/my-teams', 'auth/teams/my-teams'])
  async getMyTeams(@GetUser() uid: string) {
    return this.teamsService.getMyTeams(uid);
  }

  // 3. Create Team
  @Post(['teams', 'auth/teams'])
  @HttpCode(HttpStatus.CREATED)
  async createTeam(@GetUser() uid: string, @Body() dto: CreateTeamDto) {
    return this.teamsService.createTeam(uid, dto);
  }

  // 4. Update Team
  @Put(['teams/:id', 'auth/teams/:id'])
  @HttpCode(HttpStatus.OK)
  async updateTeam(
    @GetUser() uid: string,
    @Param('id') id: string,
    @Body() dto: UpdateTeamDto,
  ) {
    return this.teamsService.updateTeam(uid, id, dto);
  }

  // 5. Join Team
  @Post(['teams/:id/join', 'auth/teams/:id/join'])
  @HttpCode(HttpStatus.OK)
  async joinTeam(@GetUser() uid: string, @Param('id') id: string) {
    return this.teamsService.joinTeam(uid, id);
  }

  // 6. Leave Team
  @Post(['teams/:id/leave', 'auth/teams/:id/leave'])
  @HttpCode(HttpStatus.OK)
  async leaveTeam(@GetUser() uid: string, @Param('id') id: string) {
    return this.teamsService.leaveTeam(uid, id);
  }
}
