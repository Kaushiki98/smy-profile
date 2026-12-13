import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(
    actorId: string | null,
    action: string,
    entityType: string,
    entityId?: string | null,
    metadata?: unknown,
    ip?: string | null,
  ) {
    let safe: Prisma.InputJsonValue | undefined;
    if (metadata !== undefined) {
      safe = JSON.parse(JSON.stringify(metadata)) as Prisma.InputJsonValue;
    }
    await this.prisma.auditLog.create({
      data: {
        actorId,
        action,
        entityType,
        entityId: entityId ?? null,
        metadata: safe,
        ip: ip ?? null,
      },
    });
  }
}
