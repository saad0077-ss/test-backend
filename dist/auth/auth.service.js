"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const uuid_1 = require("uuid");
const bcrypt = __importStar(require("bcryptjs"));
const jwt = __importStar(require("jsonwebtoken"));
const database_service_1 = require("../database/database.service");
const mail_service_1 = require("../mail/mail.service");
let AuthService = class AuthService {
    constructor(dbService, mailService) {
        this.dbService = dbService;
        this.mailService = mailService;
    }
    getJwtSecret() {
        return process.env.JWT_SECRET || 'test-secret-change-in-real-backend';
    }
    generateOTP() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }
    sanitizeUser(user) {
        const { password, ...safeUser } = user;
        return safeUser;
    }
    async sendOtp(dto) {
        const db = this.dbService.readDB();
        const { email, type } = dto;
        const userExists = db.users.find((u) => u.email === email);
        if (type === 'register' && userExists) {
            throw new common_1.ConflictException({ message: 'Email is already registered' });
        }
        if (type === 'forgot_password' && !userExists) {
            throw new common_1.NotFoundException({ message: 'No account found with this email' });
        }
        const otp = this.generateOTP();
        const expiresAt = Date.now() + 10 * 60 * 1000;
        if (!db.otps)
            db.otps = [];
        db.otps = db.otps.filter((o) => o.email !== email);
        db.otps.push({ email, otp, type, expiresAt });
        this.dbService.writeDB(db);
        console.log(`\n========================================`);
        console.log(`  📧  OTP FOR: ${email}`);
        console.log(`  🔑  CODE:    ${otp}`);
        console.log(`  🏷️  TYPE:    ${type}`);
        console.log(`========================================\n`);
        if (this.mailService.devMode) {
            return { message: 'OTP sent successfully (DEV MODE - check server console)' };
        }
        this.mailService.sendOtpEmail(email, otp);
        return { message: 'OTP sent successfully' };
    }
    async register(dto) {
        const db = this.dbService.readDB();
        const { email, phone, password, otp } = dto;
        const validOtpRecord = (db.otps || []).find((o) => o.email === email && o.otp === otp && o.type === 'register');
        if (!validOtpRecord) {
            throw new common_1.BadRequestException({ message: 'Invalid OTP' });
        }
        if (Date.now() > validOtpRecord.expiresAt) {
            throw new common_1.BadRequestException({ message: 'OTP has expired' });
        }
        const exists = db.users.find((u) => u.email === email || u.phone === phone);
        if (exists) {
            throw new common_1.ConflictException({ message: 'Email or phone already registered' });
        }
        const now = new Date().toISOString();
        const passwordHash = await bcrypt.hash(password, 10);
        const newUser = {
            _id: (0, uuid_1.v4)(),
            uid: (0, uuid_1.v4)(),
            displayName: '',
            userName: `user_${Math.random().toString(36).substring(2, 8)}`,
            email,
            phone,
            password: passwordHash,
            isActive: true,
            createdAt: now,
            updatedAt: now,
        };
        db.users.push(newUser);
        db.otps = db.otps.filter((o) => o.email !== email);
        this.dbService.writeDB(db);
        const token = jwt.sign({ uid: newUser.uid }, this.getJwtSecret(), {
            expiresIn: '7d',
        });
        return { user: this.sanitizeUser(newUser), token };
    }
    async resetPassword(dto) {
        const db = this.dbService.readDB();
        const { email, otp, newPassword } = dto;
        const validOtpRecord = (db.otps || []).find((o) => o.email === email && o.otp === otp && o.type === 'forgot_password');
        if (!validOtpRecord) {
            throw new common_1.BadRequestException({ message: 'Invalid OTP' });
        }
        if (Date.now() > validOtpRecord.expiresAt) {
            throw new common_1.BadRequestException({ message: 'OTP has expired' });
        }
        const userIndex = db.users.findIndex((u) => u.email === email);
        if (userIndex === -1) {
            throw new common_1.NotFoundException({ message: 'User not found' });
        }
        db.users[userIndex].password = await bcrypt.hash(newPassword, 10);
        db.users[userIndex].updatedAt = new Date().toISOString();
        db.otps = db.otps.filter((o) => o.email !== email);
        this.dbService.writeDB(db);
        return { message: 'Password reset successfully!' };
    }
    async login(dto) {
        const db = this.dbService.readDB();
        const { identifier, password } = dto;
        const user = db.users.find((u) => u.email === identifier || u.phone === identifier);
        if (!user) {
            throw new common_1.NotFoundException({ message: 'User not found' });
        }
        const valid = await bcrypt.compare(password, user.password || '');
        if (!valid) {
            throw new common_1.UnauthorizedException({ message: 'Invalid password' });
        }
        const token = jwt.sign({ uid: user.uid }, this.getJwtSecret(), {
            expiresIn: '7d',
        });
        return { user: this.sanitizeUser(user), token };
    }
    async googleLogin(dto) {
        const db = this.dbService.readDB();
        const { email, displayName } = dto;
        let user = db.users.find((u) => u.email === email);
        const now = new Date().toISOString();
        if (!user) {
            user = {
                _id: (0, uuid_1.v4)(),
                uid: (0, uuid_1.v4)(),
                displayName: displayName || email.split('@')[0],
                userName: email.split('@')[0] + Math.floor(Math.random() * 1000),
                email,
                phone: '',
                password: null,
                isActive: true,
                createdAt: now,
                updatedAt: now,
            };
            db.users.push(user);
            this.dbService.writeDB(db);
        }
        const token = jwt.sign({ uid: user.uid }, this.getJwtSecret(), {
            expiresIn: '7d',
        });
        return { user: this.sanitizeUser(user), token };
    }
    getMe(uid) {
        const db = this.dbService.readDB();
        const user = db.users.find((u) => u.uid === uid);
        if (!user) {
            throw new common_1.NotFoundException({ message: 'User not found' });
        }
        return this.sanitizeUser(user);
    }
    logout() {
        return {
            message: 'Logged out successfully. Please remove the token on the client.',
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService,
        mail_service_1.MailService])
], AuthService);
//# sourceMappingURL=auth.service.js.map