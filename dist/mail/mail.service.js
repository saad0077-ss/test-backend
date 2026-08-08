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
var MailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailService = void 0;
const common_1 = require("@nestjs/common");
const nodemailer = __importStar(require("nodemailer"));
let MailService = MailService_1 = class MailService {
    constructor() {
        this.logger = new common_1.Logger(MailService_1.name);
        this.devMode = false;
    }
    onModuleInit() {
        const user = process.env.GMAIL_USER?.trim();
        const pass = process.env.GMAIL_PASS?.replace(/\s+/g, '').trim();
        if (!user || !pass) {
            this.logger.warn(`⚠️ [GMAIL SMTP WARNING] GMAIL_USER or GMAIL_PASS environment variable is missing on server!`);
        }
        this.transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 465,
            secure: true,
            auth: {
                user,
                pass,
            },
            tls: {
                rejectUnauthorized: false,
            },
        });
        this.transporter.verify((error) => {
            if (error) {
                this.logger.error(`❌ [GMAIL SMTP ERROR] ${error.message}`);
                this.logger.warn(`💡 Ensure GMAIL_USER and GMAIL_PASS (App Password) are set in Render Environment variables.`);
            }
            else {
                this.logger.log(`✅ [GMAIL SMTP SUCCESS] Ready to send emails via ${user}`);
            }
        });
    }
    async sendOtpEmail(to, otp) {
        if (this.devMode) {
            this.logger.log(`[DEV MODE] Skipped sending OTP email to ${to}`);
            return;
        }
        const user = process.env.GMAIL_USER?.trim();
        try {
            const info = await this.transporter.sendMail({
                from: `"Nelt Esports" <${user}>`,
                to,
                subject: '🎮 Your Nelt Esports OTP Code',
                html: `
            <div style="font-family:Arial,sans-serif;max-width:400px;margin:auto;padding:24px;background:#09090B;border-radius:12px;color:white;">
                <h2 style="color:#4090FF;">Nelt Esports</h2>
                <p>Your verification code is:</p>
                <h1 style="font-size:48px;letter-spacing:12px;color:#fff;background:#1e1e1e;padding:16px;border-radius:8px;text-align:center;">${otp}</h1>
                <p style="color:#aaa;font-size:13px;">This code expires in <strong>10 minutes</strong>. Do not share it with anyone.</p>
            </div>
        `,
            });
            this.logger.log(`[EMAIL SENT] OTP sent to ${to} (MessageID: ${info.messageId})`);
        }
        catch (err) {
            this.logger.error(`[EMAIL FAILED] Could not send OTP to ${to}: ${err?.message || err}`);
        }
    }
};
exports.MailService = MailService;
exports.MailService = MailService = MailService_1 = __decorate([
    (0, common_1.Injectable)()
], MailService);
//# sourceMappingURL=mail.service.js.map