import { OnModuleInit } from '@nestjs/common';
export declare class MailService implements OnModuleInit {
    private readonly logger;
    private transporter;
    readonly devMode = false;
    onModuleInit(): void;
    sendOtpEmail(to: string, otp: string): Promise<void>;
}
