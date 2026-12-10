import { randomUUID } from "node:crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

type StorageConfig = {
  accessKeyId: string;
  secretAccessKey: string;
  endpoint: string;
  region: string;
  bucket: string;
  publicUrl: string | null;
};

function getStorageConfig(): StorageConfig | null {
  const accessKeyId = process.env.S3_ACCESS_KEY_ID ?? process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY ?? process.env.AWS_SECRET_ACCESS_KEY;
  const endpoint = process.env.S3_ENDPOINT ?? process.env.AWS_ENDPOINT_URL;
  const region = process.env.S3_REGION ?? process.env.AWS_REGION;
  const bucket = process.env.S3_BUCKET ?? process.env.AWS_S3_BUCKET;
  if (!accessKeyId || !secretAccessKey || !endpoint || !region || !bucket) return null;
  return {
    accessKeyId,
    secretAccessKey,
    endpoint,
    region,
    bucket,
    publicUrl: process.env.S3_PUBLIC_URL ?? null,
  };
}

function getClient(config: StorageConfig) {
  return new S3Client({
    region: config.region,
    endpoint: config.endpoint,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
    forcePathStyle: true,
  });
}

function buildObjectKey(filename: string, folder = "wedding/uploads") {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `${folder}/${randomUUID()}-${safeName}`;
}

function publicObjectUrl(config: StorageConfig, key: string) {
  if (config.publicUrl) return `${config.publicUrl.replace(/\/$/, "")}/${key}`;
  const endpoint = config.endpoint.replace(/\/$/, "");
  return `${endpoint}/${config.bucket}/${key}`;
}

export function isStorageConfigured() {
  return getStorageConfig() !== null;
}

export async function createUploadTarget(filename: string, contentType: string) {
  const config = getStorageConfig();
  if (!config) {
    return { available: false as const };
  }

  const key = buildObjectKey(filename);
  const client = getClient(config);
  const command = new PutObjectCommand({
    Bucket: config.bucket,
    Key: key,
    ContentType: contentType,
  });
  const uploadUrl = await getSignedUrl(client, command, { expiresIn: 900 });
  return {
    available: true as const,
    uploadUrl,
    key,
    publicUrl: publicObjectUrl(config, key),
  };
}

export async function uploadBuffer(filename: string, contentType: string, body: Buffer) {
  const config = getStorageConfig();
  if (!config) throw new Error("Storage is not configured");

  const key = buildObjectKey(filename);
  const client = getClient(config);
  await client.send(
    new PutObjectCommand({
      Bucket: config.bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );
  return {
    key,
    publicUrl: publicObjectUrl(config, key),
  };
}
