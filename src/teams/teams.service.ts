import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService, TeamRecord } from '../database/database.service';
import { CreateTeamDto, UpdateTeamDto } from './dto/team.dto';

@Injectable()
export class TeamsService {
  constructor(private readonly dbService: DatabaseService) {}

  getSuggestedTeams(uid: string) {
    const db = this.dbService.readDB();
    const teams = db.teams || [];
    return teams.filter((t) => !t.members || !t.members.includes(uid));
  }

  getMyTeams(uid: string) {
    const db = this.dbService.readDB();
    if (!db.teams) db.teams = [];
    return db.teams.filter((t) => t.members && t.members.includes(uid));
  }

  createTeam(uid: string, dto: CreateTeamDto) {
    const db = this.dbService.readDB();
    if (!db.teams) db.teams = [];

    const { name, flagEmoji, regionOrIso, games, logoType, socialLinks, ...rest } =
      dto;

    const teamId = uuidv4();
    const newTeam: TeamRecord = {
      _id: teamId,
      id: teamId,
      name: name || 'Unnamed Team',
      flagEmoji: flagEmoji || '🏳️',
      regionOrIso: regionOrIso || 'Global',
      games: games || [],
      memberCount: 1,
      logoType: logoType || 'default',
      socialLinks: socialLinks || {},
      creatorUid: uid,
      members: [uid],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...rest,
    };

    db.teams.push(newTeam);
    this.dbService.writeDB(db);

    return newTeam;
  }

  updateTeam(uid: string, id: string, dto: UpdateTeamDto) {
    const db = this.dbService.readDB();
    if (!db.teams) db.teams = [];

    const teamIndex = db.teams.findIndex((t) => t.id === id || t._id === id);
    if (teamIndex === -1) {
      throw new NotFoundException({ message: 'Team not found' });
    }

    const team = db.teams[teamIndex];
    if (team.creatorUid !== uid) {
      throw new ForbiddenException({
        message: 'Only the creator can edit this team',
      });
    }

    db.teams[teamIndex] = {
      ...team,
      ...dto,
      updatedAt: new Date().toISOString(),
    };

    this.dbService.writeDB(db);
    return {
      message: 'Team updated successfully',
      team: db.teams[teamIndex],
    };
  }

  joinTeam(uid: string, id: string) {
    const db = this.dbService.readDB();
    if (!db.teams) db.teams = [];

    const teamIndex = db.teams.findIndex((t) => t.id === id || t._id === id);
    if (teamIndex === -1) {
      throw new NotFoundException({ message: 'Team not found' });
    }

    const team = db.teams[teamIndex];
    if (!team.members) team.members = [];

    if (!team.members.includes(uid)) {
      team.members.push(uid);
      team.memberCount = team.members.length;
      this.dbService.writeDB(db);
    }

    return { message: 'Joined team successfully', team };
  }

  leaveTeam(uid: string, id: string) {
    const db = this.dbService.readDB();
    if (!db.teams) db.teams = [];

    const teamIndex = db.teams.findIndex((t) => t.id === id || t._id === id);
    if (teamIndex === -1) {
      throw new NotFoundException({ message: 'Team not found' });
    }

    const team = db.teams[teamIndex];
    if (team.members) {
      team.members = team.members.filter((memberUid) => memberUid !== uid);
      team.memberCount = team.members.length;
      this.dbService.writeDB(db);
    }

    return { message: 'Left team successfully', team };
  }
}
