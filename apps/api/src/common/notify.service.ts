import { Injectable } from "@nestjs/common";
import { MailService } from "../integrations/mail.service";
import { WhatsAppService } from "../integrations/whatsapp.service";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class NotifyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly whatsapp: WhatsAppService,
  ) {}

  async staff(title: string, body: string, link?: string) {
    const users = await this.prisma.user.findMany({
      where: {
        status: "ACTIVE",
        deletedAt: null,
        roles: { some: { role: { name: { in: ["SUPER_ADMIN", "ADMIN", "SALES", "PROCUREMENT"] } } } },
      },
    });
    await this.push(
      users.map((user) => user.id),
      title,
      body,
      link,
    );
    const settings = await this.prisma.siteSetting.findUnique({ where: { key: "company" } });
    const phone = (settings?.value as { whatsapp?: string } | null)?.whatsapp;
    if (phone) await this.whatsapp.sendText(phone, `${title}\n${body}`);
  }

  async push(userIds: string[], title: string, body: string, link?: string) {
    const unique = [...new Set(userIds.filter(Boolean))];
    if (!unique.length) return;
    await this.prisma.notification.createMany({
      data: unique.map((userId) => ({ userId, title, body, link })),
    });
    const users = await this.prisma.user.findMany({ where: { id: { in: unique }, deletedAt: null } });
    await Promise.all(
      users.map((user) =>
        this.mail.send(user.email, title, `${body}${link ? `\n\n${process.env.WEB_ORIGIN || ""}${link}` : ""}`),
      ),
    );
  }
}
