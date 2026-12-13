import { Module } from "@nestjs/common";
import { DocumentsService } from "../platform/documents.service";
import { CommerceService } from "./commerce.service";
import { FulfilmentService } from "./fulfilment.service";
import { TradingController } from "./trading.controller";

@Module({
  controllers: [TradingController],
  providers: [CommerceService, FulfilmentService, DocumentsService],
  exports: [CommerceService, FulfilmentService],
})
export class TradingModule {}
