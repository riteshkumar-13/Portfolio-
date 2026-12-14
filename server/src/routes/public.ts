import { Router } from 'express';
import { z } from 'zod';
import { db, parseJsonArray, toBool } from '../db/client.js';
import { requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

const profileSchema = z.object({
  full_name: z.string().min(2).max(120),
  headline: z.string().min(2).max(200),
  short_intro: z.string().min(10).max(2000),
  current_education_status: z.string().min(2).max(250),
  technical_interests: z.string().min(2).max(500),
  career_goal: z.string().min(5).max(1500),
  career_roles: z.array(z.string().min(1)).default([]),
  willing_to_work_on: z.array(z.string().min(1)).default([]),
  about_academic_background: z.string().max(3000).optional().default(''),
  about_programming_journey: z.string().max(3000).optional().default(''),
  about_technical_interests: z.string().max(3000).optional().default(''),
  about_problem_solving: z.string().max(3000).optional().default(''),
  about_learning_journey: z.string().max(3000).optional().default(''),
  about_professional_ambitions: z.string().max(3000).optional().default(''),
  about_philosophy: z.string().max(3000).optional().default(''),
  location: z.string().max(150).optional().default(''),
  email: z.string().max(160).optional().default(''),
  phone: z.string().max(40).optional().default(''),
  github_url: z.string().max(400).optional().default(''),
  linkedin_url: z.string().max(400).optional().default(''),
  website_url: z.string().max(400).optional().default(''),
  availability_status: z.string().min(2).max(200),
  avatar_url: z.string().max(500).optional().default(''),
});

const skillSchema = z.object({
  name: z.string().min(1).max(100),
  category: z.string().min(1).max(80),
  status: z.enum(['established', 'learning']).default('established'),
  notes: z.string().max(250).optional().default(''),
  sort_order: z.coerce.number().int().default(0),
});

const certificationSchema = z.object({
  title: z.string().min(2).max(180),
  category: z.string().min(2).max(60),
  issuer: z.string().min(2).max(150),
  issue_date: z.string().max(60).optional().default(''),
  document_url: z.string().max(500).optional().default(''),
  verification_url: z.string().max(500).optional().default(''),
  description: z.string().max(1500).optional().default(''),
  sort_order: z.coerce.number().int().default(0),
});

function formatProfile(row: Record<string, unknown> | undefined) {
  if (!row) return null;
  return {
    ...row,
    career_roles: parseJsonArray(row.career_roles),
    willing_to_work_on: parseJsonArray(row.willing_to_work_on),
  };
}

router.get('/overview', async (_req, res, next) => {
  try {
    const [profileRes, projRes, skillsRes, eduRes, expRes, certsRes] =
      await Promise.all([
        db.query('SELECT * FROM profile WHERE id = 1'),
        db.query(
          'SELECT * FROM projects WHERE featured = $1 ORDER BY sort_order ASC, id DESC LIMIT 6',
          [true]
        ),
        db.query('SELECT * FROM skills ORDER BY sort_order ASC, id ASC'),
        db.query('SELECT * FROM education_records ORDER BY sort_order ASC, id ASC'),
        db.query('SELECT * FROM experiences ORDER BY sort_order ASC, id ASC'),
        db.query('SELECT * FROM certifications ORDER BY sort_order ASC, id ASC'),
      ]);

    const featuredProjects = projRes.rows.map((p) => ({
      ...p,
      featured: toBool(p.featured),
      objectives: parseJsonArray(p.objectives),
      tech_stack: parseJsonArray(p.tech_stack),
      features: parseJsonArray(p.features),
      screenshot_urls: parseJsonArray(p.screenshot_urls),
    }));

    const experiences = expRes.rows.map((e) => ({
      ...e,
      responsibilities: parseJsonArray(e.responsibilities),
      tech_stack: parseJsonArray(e.tech_stack),
    }));

    res.json({
      profile: formatProfile(profileRes.rows[0]),
      featuredProjects,
      skills: skillsRes.rows,
      education: eduRes.rows,
      experiences,
      certifications: certsRes.rows,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/profile', async (_req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM profile WHERE id = 1');
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    res.json({ profile: formatProfile(result.rows[0]) });
  } catch (err) {
    next(err);
  }
});

router.put('/admin/profile', requireAdmin, validateBody(profileSchema), async (req, res, next) => {
  try {
    const d = req.body as z.infer<typeof profileSchema>;
    const updated = await db.query(
      `UPDATE profile SET
        full_name=$1, headline=$2, short_intro=$3, current_education_status=$4,
        technical_interests=$5, career_goal=$6, career_roles=$7, willing_to_work_on=$8,
        about_academic_background=$9, about_programming_journey=$10,
        about_technical_interests=$11, about_problem_solving=$12,
        about_learning_journey=$13, about_professional_ambitions=$14,
        about_philosophy=$15, location=$16, email=$17, phone=$18,
        github_url=$19, linkedin_url=$20, website_url=$21,
        availability_status=$22, avatar_url=$23, updated_at=CURRENT_TIMESTAMP
      WHERE id = 1 RETURNING *`,
      [
        d.full_name,
        d.headline,
        d.short_intro,
        d.current_education_status,
        d.technical_interests,
        d.career_goal,
        JSON.stringify(d.career_roles),
        JSON.stringify(d.willing_to_work_on),
        d.about_academic_background,
        d.about_programming_journey,
        d.about_technical_interests,
        d.about_problem_solving,
        d.about_learning_journey,
        d.about_professional_ambitions,
        d.about_philosophy,
        d.location,
        d.email,
        d.phone,
        d.github_url,
        d.linkedin_url,
        d.website_url,
        d.availability_status,
        d.avatar_url,
      ]
    );
    res.json({ profile: formatProfile(updated.rows[0]) });
  } catch (err) {
    next(err);
  }
});

// Skills
router.get('/skills', async (_req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM skills ORDER BY sort_order ASC, id ASC');
    res.json({ skills: result.rows });
  } catch (err) {
    next(err);
  }
});

router.post('/admin/skills', requireAdmin, validateBody(skillSchema), async (req, res, next) => {
  try {
    const d = req.body as z.infer<typeof skillSchema>;
    const result = await db.query(
      `INSERT INTO skills (name, category, status, notes, sort_order)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [d.name, d.category, d.status, d.notes, d.sort_order]
    );
    res.status(201).json({ skill: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

router.put('/admin/skills/:id', requireAdmin, validateBody(skillSchema), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const d = req.body as z.infer<typeof skillSchema>;
    const result = await db.query(
      `UPDATE skills SET name=$1, category=$2, status=$3, notes=$4, sort_order=$5
       WHERE id=$6 RETURNING *`,
      [d.name, d.category, d.status, d.notes, d.sort_order, id]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Skill not found' });
      return;
    }
    res.json({ skill: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

router.delete('/admin/skills/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = await db.query('DELETE FROM skills WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      res.status(404).json({ error: 'Skill not found' });
      return;
    }
    res.json({ message: 'Skill deleted' });
  } catch (err) {
    next(err);
  }
});

// Certifications & Achievements
router.get('/certifications', async (_req, res, next) => {
  try {
    const result = await db.query(
      'SELECT * FROM certifications ORDER BY sort_order ASC, id DESC'
    );
    res.json({ certifications: result.rows });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/admin/certifications',
  requireAdmin,
  validateBody(certificationSchema),
  async (req, res, next) => {
    try {
      const d = req.body as z.infer<typeof certificationSchema>;
      const result = await db.query(
        `INSERT INTO certifications (
          title, category, issuer, issue_date, document_url, verification_url, description, sort_order
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
        [
          d.title,
          d.category,
          d.issuer,
          d.issue_date,
          d.document_url,
          d.verification_url,
          d.description,
          d.sort_order,
        ]
      );
      res.status(201).json({ certification: result.rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

router.put(
  '/admin/certifications/:id',
  requireAdmin,
  validateBody(certificationSchema),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const d = req.body as z.infer<typeof certificationSchema>;
      const result = await db.query(
        `UPDATE certifications SET
          title=$1, category=$2, issuer=$3, issue_date=$4, document_url=$5,
          verification_url=$6, description=$7, sort_order=$8
         WHERE id=$9 RETURNING *`,
        [
          d.title,
          d.category,
          d.issuer,
          d.issue_date,
          d.document_url,
          d.verification_url,
          d.description,
          d.sort_order,
          id,
        ]
      );
      if (result.rows.length === 0) {
        res.status(404).json({ error: 'Certification not found' });
        return;
      }
      res.json({ certification: result.rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/admin/certifications/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = await db.query('DELETE FROM certifications WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      res.status(404).json({ error: 'Certification not found' });
      return;
    }
    res.json({ message: 'Certification deleted' });
  } catch (err) {
    next(err);
  }
});

// Admin Stats
router.get('/admin/stats', requireAdmin, async (_req, res, next) => {
  try {
    const [proj, edu, sems, exp, certs, docs, unread] = await Promise.all([
      db.query<{ c: number | string }>('SELECT COUNT(*) AS c FROM projects'),
      db.query<{ c: number | string }>('SELECT COUNT(*) AS c FROM education_records'),
      db.query<{ c: number | string }>('SELECT COUNT(*) AS c FROM semester_results'),
      db.query<{ c: number | string }>('SELECT COUNT(*) AS c FROM experiences'),
      db.query<{ c: number | string }>('SELECT COUNT(*) AS c FROM certifications'),
      db.query<{ c: number | string }>('SELECT COUNT(*) AS c FROM documents'),
      db.query<{ c: number | string }>(
        "SELECT COUNT(*) AS c FROM contact_messages WHERE status = 'unread'"
      ),
    ]);
    res.json({
      stats: {
        projects: Number(proj.rows[0]?.c ?? 0),
        education: Number(edu.rows[0]?.c ?? 0),
        semesters: Number(sems.rows[0]?.c ?? 0),
        experiences: Number(exp.rows[0]?.c ?? 0),
        certifications: Number(certs.rows[0]?.c ?? 0),
        documents: Number(docs.rows[0]?.c ?? 0),
        unreadMessages: Number(unread.rows[0]?.c ?? 0),
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
