/**
 * S3 / Cloudflare R2 / Supabase Storage signed URL service + privacy-enforced photo variant resolution.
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

function hasSupabaseStorage(): boolean {
  return Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);
}

function encodeStoragePath(objectKey: string): string {
  return objectKey.split('/').map(encodeURIComponent).join('/');
}

async function createSupabaseSignedUploadUrl(objectKey: string): Promise<string | null> {
  if (!hasSupabaseStorage()) return null;
  const baseUrl = env.SUPABASE_URL!.replace(/\/$/, '');
  const endpoint = `${baseUrl}/storage/v1/object/upload/sign/${encodeURIComponent(env.SUPABASE_STORAGE_BUCKET)}/${encodeStoragePath(objectKey)}`;
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY!,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY!}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { url?: string; signedURL?: string };
    const signedPath = data.url ?? data.signedURL;
    if (!signedPath) return null;
    return signedPath.startsWith('http') ? signedPath : `${baseUrl}/storage/v1${signedPath}`;
  } catch {
    return null;
  }
}

async function createSupabaseSignedReadUrl(objectKey: string, expiresIn = 900): Promise<string | null> {
  if (!hasSupabaseStorage()) return null;
  const baseUrl = env.SUPABASE_URL!.replace(/\/$/, '');
  const endpoint = `${baseUrl}/storage/v1/object/sign/${encodeURIComponent(env.SUPABASE_STORAGE_BUCKET)}/${encodeStoragePath(objectKey)}`;
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY!,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY!}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ expiresIn }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { signedURL?: string; signedUrl?: string };
    const signedPath = data.signedURL ?? data.signedUrl;
    if (!signedPath) return null;
    return signedPath.startsWith('http') ? signedPath : `${baseUrl}/storage/v1${signedPath}`;
  } catch {
    return null;
  }
}

export async function createSignedUploadUrl(
  objectKey: string,
  contentType: string
): Promise<{ uploadUrl: string; objectKey: string }> {
  const supabaseUrl = await createSupabaseSignedUploadUrl(objectKey);
  if (supabaseUrl) {
    return { uploadUrl: supabaseUrl, objectKey };
  }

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
  const supabaseUrl = await createSupabaseSignedReadUrl(objectKey, 900);
  if (supabaseUrl) {
    return isBlurred ? `${supabaseUrl}&blur=40&wm=saath` : supabaseUrl;
  }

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
