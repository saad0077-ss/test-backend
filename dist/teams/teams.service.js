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
exports.TeamsService = void 0;
const common_1 = require("@nestjs/common");
const uuid_1 = require("uuid");
const database_service_1 = require("../database/database.service");
const cloudinary_service_1 = require("../common/cloudinary/cloudinary.service");
let TeamsService = class TeamsService {
    constructor(dbService, cloudinaryService) {
        this.dbService = dbService;
        this.cloudinaryService = cloudinaryService;
    }
    getSuggestedTeams(uid) {
        const db = this.dbService.readDB();
        const teams = db.teams || [];
        return teams.filter((t) => !t.members || !t.members.includes(uid));
    }
    getMyTeams(uid) {
        const db = this.dbService.readDB();
        if (!db.teams)
            db.teams = [];
        return db.teams.filter((t) => t.members && t.members.includes(uid));
    }
    async createTeam(uid, dto) {
        const db = this.dbService.readDB();
        if (!db.teams)
            db.teams = [];
        const { name, flagEmoji, regionOrIso, games, logoType, socialLinks, ...rest } = dto;
        let logoUrl = rest.logoUrl;
        if (logoUrl) {
            logoUrl = await this.cloudinaryService.uploadImageString(logoUrl, 'nelt/teams/logos');
        }
        let bannerUrl = rest.bannerUrl;
        if (bannerUrl && (bannerUrl.startsWith('data:') || bannerUrl.startsWith('file:') || bannerUrl.startsWith('/'))) {
            bannerUrl = await this.cloudinaryService.uploadImageString(bannerUrl, 'nelt/teams/banners');
        }
        const teamId = (0, uuid_1.v4)();
        const newTeam = {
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
            ...(logoUrl ? { logoUrl } : {}),
            ...(bannerUrl ? { bannerUrl } : {}),
        };
        db.teams.push(newTeam);
        this.dbService.writeDB(db);
        return newTeam;
    }
    async updateTeam(uid, id, dto) {
        const db = this.dbService.readDB();
        if (!db.teams)
            db.teams = [];
        const teamIndex = db.teams.findIndex((t) => t.id === id || t._id === id);
        if (teamIndex === -1) {
            throw new common_1.NotFoundException({ message: 'Team not found' });
        }
        const team = db.teams[teamIndex];
        if (team.creatorUid !== uid) {
            throw new common_1.ForbiddenException({
                message: 'Only the creator can edit this team',
            });
        }
        let logoUrl = dto.logoUrl;
        if (logoUrl) {
            logoUrl = await this.cloudinaryService.uploadImageString(logoUrl, 'nelt/teams/logos');
            dto.logoUrl = logoUrl;
        }
        let bannerUrl = dto.bannerUrl;
        if (bannerUrl && (bannerUrl.startsWith('data:') || bannerUrl.startsWith('file:') || bannerUrl.startsWith('/'))) {
            bannerUrl = await this.cloudinaryService.uploadImageString(bannerUrl, 'nelt/teams/banners');
            dto.bannerUrl = bannerUrl;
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
    joinTeam(uid, id) {
        const db = this.dbService.readDB();
        if (!db.teams)
            db.teams = [];
        const teamIndex = db.teams.findIndex((t) => t.id === id || t._id === id);
        if (teamIndex === -1) {
            throw new common_1.NotFoundException({ message: 'Team not found' });
        }
        const team = db.teams[teamIndex];
        if (!team.members)
            team.members = [];
        if (!team.members.includes(uid)) {
            team.members.push(uid);
            team.memberCount = team.members.length;
            this.dbService.writeDB(db);
        }
        return { message: 'Joined team successfully', team };
    }
    leaveTeam(uid, id) {
        const db = this.dbService.readDB();
        if (!db.teams)
            db.teams = [];
        const teamIndex = db.teams.findIndex((t) => t.id === id || t._id === id);
        if (teamIndex === -1) {
            throw new common_1.NotFoundException({ message: 'Team not found' });
        }
        const team = db.teams[teamIndex];
        if (team.members) {
            team.members = team.members.filter((memberUid) => memberUid !== uid);
            team.memberCount = team.members.length;
            this.dbService.writeDB(db);
        }
        return { message: 'Left team successfully', team };
    }
};
exports.TeamsService = TeamsService;
exports.TeamsService = TeamsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        cloudinary_service_1.CloudinaryService])
], TeamsService);
//# sourceMappingURL=teams.service.js.map