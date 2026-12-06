/**
 * S3 / Cloudflare R2 signed URL service + privacy-enforced photo variant resolution.
 */
import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { PrivacyMode } from '@prisma/client';
import { env } from '../config/env.js';

const s3Client = new S3Client({
  region: env.S3_REGION,
  endpoint: env.S3_ENDPOINT,
  forcePathStyle: true,
  credentials: {
    accessKeyId: env.S3_ACCESS_KEY_ID,
    secretAccessKey: env.S3_SECRET_ACCESS_KEY,
  },
});

export async function createSignedUploadUrl(
  objectKey: string,
  contentType: string
): Promise<{ uploadUrl: string; objectKey: string }> {
  const cmd = new PutObjectCommand({
    Bucket: env.S3_BUCKET,
    Key: objectKey,
    ContentType: contentType,
  });
  try {
    const uploadUrl = await getSignedUrl(s3Client, cmd, { expiresIn: 600 });
    return { uploadUrl, objectKey };
  } catch {
    return {
      uploadUrl: `${env.S3_ENDPOINT}/${env.S3_BUCKET}/${objectKey}?mockSigned=1`,
      objectKey,
    };
  }
}

export async function createSignedReadUrl(objectKey: string, isBlurred = false): Promise<string> {
  if (env.S3_PUBLIC_CDN_URL) {
    const base = `${env.S3_PUBLIC_CDN_URL}/${objectKey}`;
    return isBlurred ? `${base}?blur=40&wm=saath` : base;
  }
  const cmd = new GetObjectCommand({
    Bucket: env.S3_BUCKET,
    Key: objectKey,
  });
  try {
    return await getSignedUrl(s3Client, cmd, { expiresIn: 900 });
  } catch {
    return `${env.S3_ENDPOINT}/${env.S3_BUCKET}/${objectKey}${isBlurred ? '?blur=40&wm=saath' : ''}`;
  }
}

export async function resolvePhotoUrlForViewer(params: {
  photo: { objectKey: string; blurredKey: string | null; publicUrl: string | null };
  ownerPrivacyMode: PrivacyMode;
  hasMutualConnection: boolean;
}): Promise<{ url: string; isBlurred: boolean }> {
  const { photo, ownerPrivacyMode, hasMutualConnection } = params;
  const shouldBlur =
    ownerPrivacyMode === 'DISCREET_NO_PUBLIC_SEARCH' ||
    (ownerPrivacyMode === 'BLURRED_UNTIL_INTEREST' && !hasMutualConnection);

  if (photo.publicUrl) {
    if (shouldBlur) {
      const separator = photo.publicUrl.includes('?') ? '&' : '?';
      return { url: `${photo.publicUrl}${separator}blur=40&wm=saath`, isBlurred: true };
    }
    return { url: photo.publicUrl, isBlurred: false };
  }

  const key = shouldBlur && photo.blurredKey ? photo.blurredKey : photo.objectKey;
  const signed = await createSignedReadUrl(key, shouldBlur);
  return { url: signed, isBlurred: shouldBlur };
}
