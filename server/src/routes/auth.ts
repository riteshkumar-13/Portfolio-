import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import { db } from '../db/client.js';
import { env } from '../config/env.js';
import {
  AUTH_COOKIE_NAME,
  AuthenticatedRequest,
  requireAdmin,
  signAdminToken,
} from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please wait 15 minutes.' },
});

const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

router.post('/login', loginLimiter, validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body as z.infer<typeof loginSchema>;
    const result = await db.query<{
      id: number;
      email: string;
      password_hash: string;
      name: string;
    }>('SELECT id, email, password_hash, name FROM admin_users WHERE email = $1', [
      email.toLowerCase(),
    ]);

    const user = result.rows[0];
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const payload = { id: user.id, email: user.email, name: user.name };
    const token = signAdminToken(payload);

    res.cookie(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: env.isProd ? 'none' : 'lax',
      secure: env.isProd,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({ user: payload });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: env.isProd ? 'none' : 'lax',
    secure: env.isProd,
  });
  res.json({ message: 'Logged out' });
});

router.get('/me', requireAdmin, (req: AuthenticatedRequest, res) => {
  res.json({ user: req.admin });
});

export default router;
