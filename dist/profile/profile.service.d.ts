import { DatabaseService } from '../database/database.service';
import { CloudinaryService } from '../common/cloudinary/cloudinary.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
export declare class ProfileService {
    private readonly dbService;
    private readonly cloudinaryService;
    constructor(dbService: DatabaseService, cloudinaryService: CloudinaryService);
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
    updateProfile(uid: string, updates: UpdateProfileDto): Promise<{
        message: string;
        avatar: string;
        banner: string;
    }>;
}
