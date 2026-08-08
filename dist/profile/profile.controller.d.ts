import { ProfileService } from './profile.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
export declare class ProfileController {
    private readonly profileService;
    constructor(profileService: ProfileService);
    getProfile(uid: string): Promise<{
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
    }>;
    updateProfile(uid: string, dto: UpdateProfileDto): Promise<{
        message: string;
        avatar: string;
        banner: string;
    }>;
}
