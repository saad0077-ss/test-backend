import { DatabaseService } from '../database/database.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
export declare class ProfileService {
    private readonly dbService;
    constructor(dbService: DatabaseService);
    getProfile(uid: string): {
        displayName: string;
        username: string;
        avatar: string;
        bio: string;
        banner: string;
        dob: string;
        country: string;
        state: string;
        followersCount: number;
        followingCount: number;
        matchCount: number;
        socialLinks: Record<string, any>;
        userGames: any[];
        userTeam: any;
    };
    updateProfile(uid: string, updates: UpdateProfileDto): {
        message: string;
    };
}
