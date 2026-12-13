import { Global, Module } from "@nestjs/common";
import { NotifyService } from "../common/notify.service";
import { MailService } from "./mail.service";
import { PdfService } from "./pdf.service";
import { StorageService } from "./storage.service";
import { WhatsAppService } from "./whatsapp.service";

@Global()
@Module({
  providers: [MailService, PdfService, StorageService, WhatsAppService, NotifyService],
  exports: [MailService, PdfService, StorageService, WhatsAppService, NotifyService],
})
export class IntegrationsModule {}
