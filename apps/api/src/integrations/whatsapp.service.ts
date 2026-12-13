import { Injectable, Logger } from "@nestjs/common";

@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);

  configured() {
    return Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
  }

  async sendText(to: string, body: string) {
    if (!this.configured()) {
      this.logger.log("WhatsApp is not configured. Message was not sent.");
      return { delivered: false as const };
    }
    const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const response = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: to.replace(/[^\d]/g, ""),
        type: "text",
        text: { body },
      }),
    });
    if (!response.ok) {
      this.logger.error(`WhatsApp request failed: ${response.status}`);
      return { delivered: false as const };
    }
    return { delivered: true as const };
  }
}
