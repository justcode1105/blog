import { NextResponse } from "next/server";
import { connection } from "next/server";

export async function GET() {
  await connection();

  const packageName =
    process.env.ANDROID_PACKAGE_NAME || "tech.thedevblog.digest";
  const fingerprintConfig =
    process.env.ANDROID_SHA256_CERT_FINGERPRINTS ||
    process.env.ANDROID_SHA256_CERT_FINGERPRINT;

  if (!fingerprintConfig) {
    return NextResponse.json(
      { error: "ANDROID_SHA256_CERT_FINGERPRINTS is not configured" },
      { status: 404 },
    );
  }

  const normalizedFingerprints = fingerprintConfig
    .split(",")
    .map((fingerprint) => fingerprint.trim().toUpperCase())
    .filter(Boolean);

  if (
    normalizedFingerprints.length === 0 ||
    normalizedFingerprints.some(
      (fingerprint) =>
        !/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(fingerprint),
    )
  ) {
    return NextResponse.json(
      { error: "ANDROID_SHA256_CERT_FINGERPRINTS contains an invalid value" },
      { status: 500 },
    );
  }

  return NextResponse.json(
    [
      {
        relation: ["delegate_permission/common.handle_all_urls"],
        target: {
          namespace: "android_app",
          package_name: packageName,
          sha256_cert_fingerprints: normalizedFingerprints,
        },
      },
    ],
    {
      headers: {
        "Cache-Control": "public, max-age=300",
      },
    },
  );
}
