import { Injectable, Logger } from "@nestjs/common";
import { mkdir, appendFile } from "fs/promises";
import path from "path";
import { Resend } from "resend";

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  async send(to: string, subject: string, text: string) {
    const from = process.env.EMAIL_FROM || "Lakshmi Enterprises <notifications@example.com>";
    if (!process.env.RESEND_API_KEY) {
      const line = `\n---\n${new Date().toISOString()}\nTo: ${to}\nFrom: ${from}\nSubject: ${subject}\n\n${text}\n`;
      this.logger.log(`Email logged locally because RESEND_API_KEY is unset: ${subject} -> ${to}`);
      const dir = path.resolve(process.cwd(), "logs");
      await mkdir(dir, { recursive: true });
      await appendFile(path.join(dir, "emails.log"), line, "utf8");
      return { delivered: false as const };
    }
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({ from, to, subject, text });
    return { delivered: true as const };
  }
}
