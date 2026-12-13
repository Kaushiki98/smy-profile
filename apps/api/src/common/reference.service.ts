import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { formatReference } from "../trading/calc";

type CounterKey = "RFQ" | "QUO" | "SO" | "PO";

@Injectable()
export class ReferenceService {
  async next(tx: Prisma.TransactionClient, key: CounterKey) {
    const year = new Date().getUTCFullYear();
    await tx.$executeRaw`
      INSERT INTO reference_counters (key, year, last_value)
      VALUES (${key}, ${year}, 0)
      ON CONFLICT (key, year) DO NOTHING
    `;
    const rows = await tx.$queryRaw<Array<{ last_value: number }>>`
      SELECT last_value FROM reference_counters WHERE key = ${key} AND year = ${year} FOR UPDATE
    `;
    const value = Number(rows[0]?.last_value ?? 0) + 1;
    await tx.$executeRaw`
      UPDATE reference_counters SET last_value = ${value} WHERE key = ${key} AND year = ${year}
    `;
    return formatReference(key, year, value);
  }
}
