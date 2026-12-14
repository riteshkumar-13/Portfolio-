import { Router } from 'express';
import { z } from 'zod';
import { db, parseJsonArray } from '../db/client.js';
import { requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

const experienceSchema = z.object({
  company: z.string().min(2).max(160),
  role: z.string().min(2).max(160),
  employment_type: z.string().min(2).max(60),
  location: z.string().max(150).optional().default(''),
  duration: z.string().max(120).optional().default(''),
  work_description: z.string().max(3000).optional().default(''),
  responsibilities: z.array(z.string().min(1)).default([]),
  tech_stack: z.array(z.string().min(1)).default([]),
  certificate_url: z.string().max(500).optional().default(''),
  sort_order: z.coerce.number().int().default(0),
});

function formatExperience(row: Record<string, unknown>) {
  return {
    ...row,
    responsibilities: parseJsonArray(row.responsibilities),
    tech_stack: parseJsonArray(row.tech_stack),
  };
}

router.get('/experiences', async (_req, res, next) => {
  try {
    const result = await db.query(
      'SELECT * FROM experiences ORDER BY sort_order ASC, id DESC'
    );
    res.json({ experiences: result.rows.map(formatExperience) });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/admin/experiences',
  requireAdmin,
  validateBody(experienceSchema),
  async (req, res, next) => {
    try {
      const d = req.body as z.infer<typeof experienceSchema>;
      const result = await db.query(
        `INSERT INTO experiences (
          company, role, employment_type, location, duration, work_description,
          responsibilities, tech_stack, certificate_url, sort_order
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
        [
          d.company,
          d.role,
          d.employment_type,
          d.location,
          d.duration,
          d.work_description,
          JSON.stringify(d.responsibilities),
          JSON.stringify(d.tech_stack),
          d.certificate_url,
          d.sort_order,
        ]
      );
      res.status(201).json({ experience: formatExperience(result.rows[0]) });
    } catch (err) {
      next(err);
    }
  }
);

router.put(
  '/admin/experiences/:id',
  requireAdmin,
  validateBody(experienceSchema),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const d = req.body as z.infer<typeof experienceSchema>;
      const result = await db.query(
        `UPDATE experiences SET
          company=$1, role=$2, employment_type=$3, location=$4, duration=$5,
          work_description=$6, responsibilities=$7, tech_stack=$8,
          certificate_url=$9, sort_order=$10
         WHERE id=$11 RETURNING *`,
        [
          d.company,
          d.role,
          d.employment_type,
          d.location,
          d.duration,
          d.work_description,
          JSON.stringify(d.responsibilities),
          JSON.stringify(d.tech_stack),
          d.certificate_url,
          d.sort_order,
          id,
        ]
      );
      if (result.rows.length === 0) {
        res.status(404).json({ error: 'Experience not found' });
        return;
      }
      res.json({ experience: formatExperience(result.rows[0]) });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/admin/experiences/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = await db.query('DELETE FROM experiences WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      res.status(404).json({ error: 'Experience not found' });
      return;
    }
    res.json({ message: 'Experience deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
