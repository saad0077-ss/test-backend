import { DatabaseService, TeamRecord } from '../database/database.service';
import { CloudinaryService } from '../common/cloudinary/cloudinary.service';
import { CreateTeamDto, UpdateTeamDto } from './dto/team.dto';
export declare class TeamsService {
    private readonly dbService;
    private readonly cloudinaryService;
    constructor(dbService: DatabaseService, cloudinaryService: CloudinaryService);
    getSuggestedTeams(uid: string): TeamRecord[];
    getMyTeams(uid: string): TeamRecord[];
    createTeam(uid: string, dto: CreateTeamDto): Promise<TeamRecord>;
    updateTeam(uid: string, id: string, dto: UpdateTeamDto): Promise<{
        message: string;
        team: TeamRecord;
    }>;
    joinTeam(uid: string, id: string): {
        message: string;
        team: TeamRecord;
    };
    leaveTeam(uid: string, id: string): {
        message: string;
        team: TeamRecord;
    };
}
