import { Module } from "@nestjs/common";
import { DocumentsService } from "./documents.service";
import { PlatformController } from "./platform.controller";
import { PlatformService } from "./platform.service";

@Module({
  controllers: [PlatformController],
  providers: [PlatformService, DocumentsService],
  exports: [DocumentsService],
})
export class PlatformModule {}
