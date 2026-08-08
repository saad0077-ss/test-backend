import { OnModuleInit } from '@nestjs/common';
export interface UserRecord {
    _id: string;
    uid: string;
    displayName: string;
    userName: string;
    email: string;
    phone: string;
    password?: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    avatar?: string;
    bio?: string;
    banner?: string;
    dob?: string;
    country?: string;
    state?: string;
    followersCount?: number;
    followingCount?: number;
    matchCount?: number;
    socialLinks?: Record<string, any>;
    userGames?: any[];
    userTeam?: any;
    games?: string[];
}
export interface OtpRecord {
    email: string;
    otp: string;
    type: 'register' | 'forgot_password';
    expiresAt: number;
}
export interface TeamRecord {
    _id: string;
    id: string;
    name: string;
    flagEmoji: string;
    regionOrIso: string;
    games: any[];
    memberCount: number;
    logoType: string;
    socialLinks: Record<string, any>;
    creatorUid: string;
    members: string[];
    createdAt: string;
    updatedAt: string;
    [key: string]: any;
}
export interface DatabaseSchema {
    users: UserRecord[];
    otps: OtpRecord[];
    teams: TeamRecord[];
}
export declare class DatabaseService implements OnModuleInit {
    private readonly dbFile;
    onModuleInit(): void;
    readDB(): DatabaseSchema;
    writeDB(data: DatabaseSchema): void;
}
