"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProfileService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
const cloudinary_service_1 = require("../common/cloudinary/cloudinary.service");
let ProfileService = class ProfileService {
    constructor(dbService, cloudinaryService) {
        this.dbService = dbService;
        this.cloudinaryService = cloudinaryService;
    }
    getProfile(uid) {
        const db = this.dbService.readDB();
        const user = db.users.find((u) => u.uid === uid);
        if (!user) {
            throw new common_1.NotFoundException({ message: 'User not found' });
        }
        return {
            displayName: user.displayName || 'Player',
            username: user.userName || '@player',
            avatar: user.avatar || '',
            bio: user.bio || '',
            banner: user.banner || '0xFFE65C00',
            dob: user.dob || '2000-01-01',
            country: user.country || 'Unknown',
            state: user.state || 'Unknown',
            followersCount: user.followersCount || 0,
            followingCount: user.followingCount || 0,
            matchCount: user.matchCount || 0,
            socialLinks: user.socialLinks || {},
            userGames: user.userGames || [],
            userTeam: user.userTeam || null,
        };
    }
    async updateProfile(uid, updates) {
        const db = this.dbService.readDB();
        const userIndex = db.users.findIndex((u) => u.uid === uid);
        if (userIndex === -1) {
            throw new common_1.NotFoundException({ message: 'User not found' });
        }
        console.log(`[PUT /profile] Received updates for ${uid}:`, JSON.stringify(updates, null, 2));
        if (updates.avatar) {
            updates.avatar = await this.cloudinaryService.uploadImageString(updates.avatar, 'nelt/avatars');
        }
        if (updates.banner && (updates.banner.startsWith('data:') || updates.banner.startsWith('file:') || updates.banner.startsWith('/'))) {
            updates.banner = await this.cloudinaryService.uploadImageString(updates.banner, 'nelt/banners');
        }
        const allowedFields = [
            'displayName',
            'username',
            'bio',
            'country',
            'state',
            'banner',
            'avatar',
            'socialLinks',
            'userGames',
            'userTeam',
        ];
        allowedFields.forEach((field) => {
            if (updates[field] !== undefined) {
                const targetField = field === 'username' ? 'userName' : field;
                db.users[userIndex][targetField] = updates[field];
            }
        });
        if (updates.userGames !== undefined) {
            db.users[userIndex].games = updates.userGames.map((g) => g.gameName || g);
        }
        this.dbService.writeDB(db);
        return {
            message: 'Profile updated successfully',
            avatar: db.users[userIndex].avatar,
            banner: db.users[userIndex].banner,
        };
    }
};
exports.ProfileService = ProfileService;
exports.ProfileService = ProfileService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        cloudinary_service_1.CloudinaryService])
], ProfileService);
//# sourceMappingURL=profile.service.js.map