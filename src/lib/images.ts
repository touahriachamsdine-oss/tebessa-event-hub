import 'server-only';
import { pool } from '@/lib/db';

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

let tableReady: Promise<void> | null = null;

/** Creates the image table once per server instance (mirrors db/005-uploaded-images.sql). */
export function ensureImageTable(): Promise<void> {
  if (!tableReady) {
    tableReady = pool
      .query(`
        CREATE TABLE IF NOT EXISTS public.app_images (
          id text PRIMARY KEY,
          content_type text NOT NULL,
          data bytea NOT NULL,
          size_bytes integer NOT NULL,
          created_by text,
          created_at timestamptz NOT NULL DEFAULT now()
        )
      `)
      .then(() => undefined)
      .catch((error) => {
        tableReady = null;
        throw error;
      });
  }
  return tableReady;
}
