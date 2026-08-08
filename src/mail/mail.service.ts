import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter;
  public readonly devMode = false;

  onModuleInit() {
    this.transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS,
      },
    });

    this.transporter.verify((error) => {
      if (error) {
        this.logger.error(`❌ [GMAIL SMTP ERROR] ${error.message}`);
        this.logger.warn(`💡 Check process.env.GMAIL_USER and process.env.GMAIL_PASS in .env`);
      } else {
        this.logger.log(`✅ [GMAIL SMTP SUCCESS] Ready to send emails via ${process.env.GMAIL_USER}`);
      }
    });
  }

  async sendOtpEmail(to: string, otp: string): Promise<void> {
    if (this.devMode) {
      this.logger.log(`[DEV MODE] Skipped sending OTP email to ${to}`);
      return;
    }

    // Non-blocking email send in background
    this.transporter
      .sendMail({
        from: `"Nelt Esports" <${process.env.GMAIL_USER}>`,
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
      })
      .then(() => {
        this.logger.log(`[EMAIL SENT] OTP to ${to}`);
      })
      .catch((err) => {
        this.logger.error(`[EMAIL FAILED] ${err.message}`);
      });
  }
}
