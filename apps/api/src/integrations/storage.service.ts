import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const DOC_TYPES = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly root = path.resolve(process.cwd(), "storage");

  private s3() {
    return new S3Client({
      region: process.env.S3_REGION || "auto",
      endpoint: process.env.S3_ENDPOINT || undefined,
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY || "",
        secretAccessKey: process.env.S3_SECRET_KEY || "",
      },
    });
  }

  private usingS3() {
    return (
      process.env.STORAGE_DRIVER === "s3" &&
      Boolean(process.env.S3_BUCKET && process.env.S3_ACCESS_KEY && process.env.S3_SECRET_KEY)
    );
  }

  assertFile(file: Express.Multer.File, kind: "image" | "document") {
    if (!file) throw new BadRequestException("Choose a file to upload");
    if (file.size > 15 * 1024 * 1024) throw new BadRequestException("Files must be 15 MB or smaller");
    const allowed = kind === "image" ? IMAGE_TYPES : DOC_TYPES;
    if (!allowed.has(file.mimetype)) throw new BadRequestException("Upload a PDF, JPEG, PNG or WebP file");
    const head = file.buffer.subarray(0, 12);
    const ok =
      (file.mimetype === "application/pdf" && head.subarray(0, 4).toString() === "%PDF") ||
      (file.mimetype === "image/jpeg" && head[0] === 0xff && head[1] === 0xd8) ||
      (file.mimetype === "image/png" && head.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") ||
      (file.mimetype === "image/webp" && head.subarray(0, 4).toString() === "RIFF");
    if (!ok) throw new BadRequestException("The file contents do not match its type");
  }

  async save(file: Express.Multer.File, visibility: "public" | "private", kind: "image" | "document") {
    this.assertFile(file, kind);
    const extension =
      file.mimetype === "application/pdf"
        ? ".pdf"
        : file.mimetype === "image/png"
          ? ".png"
          : file.mimetype === "image/webp"
            ? ".webp"
            : ".jpg";
    const key = `${visibility}/${randomUUID()}${extension}`;
    if (this.usingS3()) {
      await this.s3().send(
        new PutObjectCommand({
          Bucket: process.env.S3_BUCKET,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
        }),
      );
    } else {
      const target = this.safePath(key);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, file.buffer);
    }
    return { key, mimeType: file.mimetype, sizeBytes: file.size, fileName: file.originalname };
  }

  async read(key: string) {
    if (key.includes("..") || !/^(public|private)\/[a-zA-Z0-9-]+\.(pdf|png|webp|jpg)$/.test(key)) {
      throw new BadRequestException("Invalid file reference");
    }
    if (this.usingS3()) {
      const url = await getSignedUrl(this.s3(), new GetObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }), {
        expiresIn: 120,
      });
      return { redirect: url as string, buffer: null, mimeType: this.mimeFromKey(key) };
    }
    const buffer = await readFile(this.safePath(key));
    return { redirect: null as string | null, buffer, mimeType: this.mimeFromKey(key) };
  }

  private mimeFromKey(key: string) {
    if (key.endsWith(".pdf")) return "application/pdf";
    if (key.endsWith(".png")) return "image/png";
    if (key.endsWith(".webp")) return "image/webp";
    return "image/jpeg";
  }

  private safePath(key: string) {
    const target = path.resolve(this.root, key);
    if (!target.startsWith(this.root)) throw new BadRequestException("Invalid file reference");
    return target;
  }

  logDriver() {
    this.logger.log(this.usingS3() ? "Using S3-compatible storage" : "Using private local storage");
  }
}
