import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

function getEncryptionKey() {
  const configuredKey = process.env.SANITY_PREMIUM_ENCRYPTION_KEY;
  if (!configuredKey) {
    throw new Error("SANITY_PREMIUM_ENCRYPTION_KEY is not configured");
  }

  const key = Buffer.from(configuredKey, "base64");
  if (key.length !== 32) {
    throw new Error("SANITY_PREMIUM_ENCRYPTION_KEY must decode to 32 bytes");
  }
  return key;
}

function getAssociatedData(documentId: string) {
  return documentId.replace(/^drafts\./, "");
}

export function encryptPremiumContent(documentId: string, content: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  cipher.setAAD(Buffer.from(getAssociatedData(documentId), "utf8"));
  const ciphertext = Buffer.concat([
    cipher.update(content, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return [
    "v1",
    iv.toString("base64url"),
    tag.toString("base64url"),
    ciphertext.toString("base64url"),
  ].join(".");
}

export function decryptPremiumContent(
  documentId: string,
  encryptedContent: string,
) {
  const [version, encodedIv, encodedTag, encodedCiphertext, extra] =
    encryptedContent.split(".");
  if (
    version !== "v1" ||
    !encodedIv ||
    !encodedTag ||
    !encodedCiphertext ||
    extra
  ) {
    throw new Error("Premium content has an invalid encrypted format");
  }

  const decipher = createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(encodedIv, "base64url"),
  );
  decipher.setAAD(Buffer.from(getAssociatedData(documentId), "utf8"));
  decipher.setAuthTag(Buffer.from(encodedTag, "base64url"));

  return Buffer.concat([
    decipher.update(Buffer.from(encodedCiphertext, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}
