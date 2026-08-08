import { TeamsService } from './teams.service';
import { CreateTeamDto, UpdateTeamDto } from './dto/team.dto';
export declare class TeamsController {
    private readonly teamsService;
    constructor(teamsService: TeamsService);
    getSuggestedTeams(uid: string): Promise<import("../database/database.service").TeamRecord[]>;
    getMyTeams(uid: string): Promise<import("../database/database.service").TeamRecord[]>;
    createTeam(uid: string, dto: CreateTeamDto): Promise<import("../database/database.service").TeamRecord>;
    updateTeam(uid: string, id: string, dto: UpdateTeamDto): Promise<{
        message: string;
        team: import("../database/database.service").TeamRecord;
    }>;
    joinTeam(uid: string, id: string): Promise<{
        message: string;
        team: import("../database/database.service").TeamRecord;
    }>;
    leaveTeam(uid: string, id: string): Promise<{
        message: string;
        team: import("../database/database.service").TeamRecord;
    }>;
}
