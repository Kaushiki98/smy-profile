import { Global, Module } from "@nestjs/common";
import { AuditService } from "../common/audit.service";
import { ReferenceService } from "../common/reference.service";
import { PrismaService } from "./prisma.service";

@Global()
@Module({
  providers: [PrismaService, AuditService, ReferenceService],
  exports: [PrismaService, AuditService, ReferenceService],
})
export class PrismaModule {}
