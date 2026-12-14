import { Router } from 'express';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import { db } from '../db/client.js';
import { requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages sent. Please try again shortly.' },
});

const contactSchema = z.object({
  sender_name: z.string().min(2, 'Name must be at least 2 characters').max(120),
  sender_email: z.string().email('Please provide a valid email address'),
  company: z.string().max(120).optional().default(''),
  inquiry_type: z
    .enum(['Job Opportunity', 'Collaboration', 'General Enquiry'])
    .default('Job Opportunity'),
  subject: z.string().min(3, 'Subject must be at least 3 characters').max(180),
  message: z.string().min(10, 'Message must be at least 10 characters').max(5000),
});

const statusSchema = z.object({
  status: z.enum(['unread', 'read', 'archived']),
});

router.post('/contact', contactLimiter, validateBody(contactSchema), async (req, res, next) => {
  try {
    const d = req.body as z.infer<typeof contactSchema>;
    const result = await db.query(
      `INSERT INTO contact_messages (sender_name, sender_email, company, inquiry_type, subject, message)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, created_at`,
      [d.sender_name, d.sender_email, d.company, d.inquiry_type, d.subject, d.message]
    );
    res.status(201).json({
      message: 'Enquiry received. Thank you for reaching out!',
      id: result.rows[0]?.id,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/admin/messages', requireAdmin, async (_req, res, next) => {
  try {
    const result = await db.query(
      'SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC'
    );
    res.json({ messages: result.rows });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/admin/messages/:id',
  requireAdmin,
  validateBody(statusSchema),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const { status } = req.body as z.infer<typeof statusSchema>;
      const result = await db.query(
        'UPDATE contact_messages SET status = $1 WHERE id = $2 RETURNING *',
        [status, id]
      );
      if (result.rows.length === 0) {
        res.status(404).json({ error: 'Message not found' });
        return;
      }
      res.json({ message: result.rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/admin/messages/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = await db.query('DELETE FROM contact_messages WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      res.status(404).json({ error: 'Message not found' });
      return;
    }
    res.json({ message: 'Message deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
