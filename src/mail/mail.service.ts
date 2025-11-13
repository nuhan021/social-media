import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
  private transporter;

  constructor(private config: ConfigService) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: this.config.get('EMAIL_USER'),
        pass: this.config.get('EMAIL_PASS'),
      },
    });
  }

  async sendOtpEmail(to: string, otp: string) {
    const mailOptions = {
      from: this.config.get('EMAIL_USER'),
      to,
      subject: 'Social Media OTP',
      text: `Your OTP code is ${otp}. It will expire in 5 minutes.`,
    };

    await this.transporter.sendMail(mailOptions);
  }
}
