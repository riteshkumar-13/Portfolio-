import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import fs from 'fs';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import publicRoutes from './routes/public.js';
import projectRoutes from './routes/projects.js';
import academicRoutes from './routes/academics.js';
import experienceRoutes from './routes/experience.js';
import documentRoutes from './routes/documents.js';
import contactRoutes from './routes/contact.js';
import resumeRoutes from './routes/resume.js';
import seoRoutes from './routes/seo.js';

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: env.clientUrl.split(',').map((s) => s.trim()),
      credentials: true,
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());

  fs.mkdirSync(env.uploadsDir, { recursive: true });
  app.use('/uploads', express.static(env.uploadsDir));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api', publicRoutes);
  app.use('/api', projectRoutes);
  app.use('/api', academicRoutes);
  app.use('/api', experienceRoutes);
  app.use('/api', documentRoutes);
  app.use('/api', contactRoutes);
  app.use('/api', resumeRoutes);
  app.use('/', seoRoutes);

  app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
  });

  app.use(errorHandler);

  return app;
}
