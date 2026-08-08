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
exports.OnboardingService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../database/database.service");
let OnboardingService = class OnboardingService {
    constructor(dbService) {
        this.dbService = dbService;
    }
    saveOnboarding(uid, dto) {
        const db = this.dbService.readDB();
        const userIndex = db.users.findIndex((u) => u.uid === uid);
        if (userIndex === -1) {
            throw new common_1.NotFoundException({ message: 'User not found' });
        }
        const { username, displayName, country, state, games } = dto;
        if (username)
            db.users[userIndex].userName = username;
        if (displayName)
            db.users[userIndex].displayName = displayName;
        if (country)
            db.users[userIndex].country = country;
        if (state)
            db.users[userIndex].state = state;
        if (games)
            db.users[userIndex].games = games;
        this.dbService.writeDB(db);
        console.log(`[ONBOARDING DATA SAVED] for user ${uid}`);
        return { message: 'Onboarding data saved successfully' };
    }
};
exports.OnboardingService = OnboardingService;
exports.OnboardingService = OnboardingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], OnboardingService);
//# sourceMappingURL=onboarding.service.js.map