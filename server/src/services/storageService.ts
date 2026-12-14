import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';

export interface StoredFile {
  storageKey: string;
  publicUrl: string;
}

let supabaseClient: SupabaseClient | null = null;

function getSupabase(): SupabaseClient {
  if (!env.supabaseUrl || !env.supabaseServiceKey) {
    throw new Error(
      'Supabase Storage selected but SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing'
    );
  }
  if (!supabaseClient) {
    supabaseClient = createClient(env.supabaseUrl, env.supabaseServiceKey);
  }
  return supabaseClient;
}

function sanitizeFileName(name: string): string {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]/g, '_');
  return `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${base}`;
}

export async function uploadFile(
  buffer: Buffer,
  originalName: string,
  mimeType: string
): Promise<StoredFile> {
  const storageKey = sanitizeFileName(originalName);

  if (env.storageProvider === 'supabase') {
    const supabase = getSupabase();
    const { error } = await supabase.storage
      .from(env.supabaseBucket)
      .upload(storageKey, buffer, {
        contentType: mimeType,
        upsert: false,
      });

    if (error) {
      throw new Error(`Supabase upload failed: ${error.message}`);
    }

    const { data } = supabase.storage
      .from(env.supabaseBucket)
      .getPublicUrl(storageKey);

    return {
      storageKey,
      publicUrl: data.publicUrl,
    };
  }

  fs.mkdirSync(env.uploadsDir, { recursive: true });
  const targetPath = path.join(env.uploadsDir, storageKey);
  fs.writeFileSync(targetPath, buffer);

  return {
    storageKey,
    publicUrl: `/uploads/${storageKey}`,
  };
}

export async function deleteStoredFile(storageKey: string): Promise<void> {
  if (!storageKey) return;

  if (env.storageProvider === 'supabase') {
    const supabase = getSupabase();
    await supabase.storage.from(env.supabaseBucket).remove([storageKey]);
    return;
  }

  const targetPath = path.join(env.uploadsDir, path.basename(storageKey));
  if (fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
  }
}

export async function readStoredFileBuffer(
  storageKey: string
): Promise<Buffer | null> {
  if (env.storageProvider === 'supabase') {
    const supabase = getSupabase();
    const { data, error } = await supabase.storage
      .from(env.supabaseBucket)
      .download(storageKey);
    if (error || !data) return null;
    const arrayBuffer = await data.arrayBuffer();
    return Buffer.from(arrayBuffer);
  }

  const targetPath = path.join(env.uploadsDir, path.basename(storageKey));
  if (!fs.existsSync(targetPath)) return null;
  return fs.readFileSync(targetPath);
}
