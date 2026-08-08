import { DatabaseService, TeamRecord } from '../database/database.service';
import { CreateTeamDto, UpdateTeamDto } from './dto/team.dto';
export declare class TeamsService {
    private readonly dbService;
    constructor(dbService: DatabaseService);
    getSuggestedTeams(uid: string): TeamRecord[];
    getMyTeams(uid: string): TeamRecord[];
    createTeam(uid: string, dto: CreateTeamDto): TeamRecord;
    updateTeam(uid: string, id: string, dto: UpdateTeamDto): {
        message: string;
        team: TeamRecord;
    };
    joinTeam(uid: string, id: string): {
        message: string;
        team: TeamRecord;
    };
    leaveTeam(uid: string, id: string): {
        message: string;
        team: TeamRecord;
    };
}
