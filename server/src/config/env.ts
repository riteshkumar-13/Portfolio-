import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const isProd = process.env.NODE_ENV === 'production';

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  siteUrl: process.env.SITE_URL || process.env.CLIENT_URL || 'http://localhost:5173',
  databaseUrl: process.env.DATABASE_URL?.trim() || '',
  sqlitePath:
    process.env.SQLITE_PATH?.trim() ||
    path.resolve(__dirname, '../../data/portfolio.db'),
  jwtSecret:
    process.env.JWT_SECRET?.trim() ||
    (isProd
      ? (() => {
          throw new Error('JWT_SECRET must be configured in production');
        })()
      : 'dev-only-insecure-secret-change-in-production-32chars'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@riteshkumar.dev',
  adminPassword: process.env.ADMIN_PASSWORD || 'ChangeMe123!',
  adminName: process.env.ADMIN_NAME || 'Ritesh Kumar',
  storageProvider: (process.env.STORAGE_PROVIDER || 'local') as 'local' | 'supabase',
  uploadsDir:
    process.env.UPLOADS_DIR?.trim() ||
    path.resolve(__dirname, '../../uploads'),
  supabaseUrl: process.env.SUPABASE_URL?.trim() || '',
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '',
  supabaseBucket: process.env.SUPABASE_STORAGE_BUCKET || 'portfolio-documents',
};
