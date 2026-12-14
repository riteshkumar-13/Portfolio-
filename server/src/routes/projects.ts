import { Router } from 'express';
import { z } from 'zod';
import { db, parseJsonArray, toBool } from '../db/client.js';
import { requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

const projectSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain lowercase letters, numbers, and hyphens only'),
  title: z.string().min(2).max(160),
  tagline: z.string().min(5).max(400),
  category: z.enum([
    'Artificial Intelligence',
    'Machine Learning',
    'Data Science',
    'Web Development',
    'Other',
  ]),
  status: z.enum(['completed', 'in_progress', 'planned']).default('completed'),
  problem_statement: z.string().max(4000).optional().default(''),
  objectives: z.array(z.string().min(1)).default([]),
  tech_stack: z.array(z.string().min(1)).default([]),
  features: z.array(z.string().min(1)).default([]),
  development_process: z.string().max(4000).optional().default(''),
  challenges: z.string().max(4000).optional().default(''),
  solutions: z.string().max(4000).optional().default(''),
  results: z.string().max(4000).optional().default(''),
  screenshot_urls: z.array(z.string().min(1)).default([]),
  github_url: z.string().max(400).optional().default(''),
  live_url: z.string().max(400).optional().default(''),
  featured: z.boolean().default(false),
  sort_order: z.coerce.number().int().default(0),
});

interface FormattedProject {
  id: number;
  slug: string;
  title: string;
  tagline: string;
  category: string;
  status: 'completed' | 'in_progress' | 'planned';
  problem_statement: string;
  objectives: string[];
  tech_stack: string[];
  features: string[];
  development_process: string;
  challenges: string;
  solutions: string;
  results: string;
  screenshot_urls: string[];
  github_url: string;
  live_url: string;
  featured: boolean;
  sort_order: number;
}

function formatProject(row: Record<string, unknown>): FormattedProject {
  return {
    ...(row as unknown as Omit<
      FormattedProject,
      'featured' | 'objectives' | 'tech_stack' | 'features' | 'screenshot_urls'
    >),
    featured: toBool(row.featured),
    objectives: parseJsonArray(row.objectives),
    tech_stack: parseJsonArray(row.tech_stack),
    features: parseJsonArray(row.features),
    screenshot_urls: parseJsonArray(row.screenshot_urls),
  };
}

router.get('/projects', async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim().toLowerCase();
    const category = String(req.query.category || '').trim();
    const status = String(req.query.status || '').trim();

    const result = await db.query(
      'SELECT * FROM projects ORDER BY featured DESC, sort_order ASC, id DESC'
    );

    let items = result.rows.map(formatProject);

    if (search) {
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(search) ||
          p.tagline.toLowerCase().includes(search) ||
          p.problem_statement.toLowerCase().includes(search) ||
          p.tech_stack.some((t) => t.toLowerCase().includes(search))
      );
    }

    if (category && category !== 'All') {
      items = items.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }

    if (status && status !== 'all') {
      items = items.filter((p) => p.status === status);
    }

    res.json({ projects: items });
  } catch (err) {
    next(err);
  }
});

router.get('/projects/:slug', async (req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM projects WHERE slug = $1', [
      req.params.slug,
    ]);
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    res.json({ project: formatProject(result.rows[0]) });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/admin/projects',
  requireAdmin,
  validateBody(projectSchema),
  async (req, res, next) => {
    try {
      const d = req.body as z.infer<typeof projectSchema>;
      const existing = await db.query('SELECT id FROM projects WHERE slug = $1', [d.slug]);
      if (existing.rows.length > 0) {
        res.status(409).json({ error: 'A project with this slug already exists' });
        return;
      }

      const result = await db.query(
        `INSERT INTO projects (
          slug, title, tagline, category, status, problem_statement, objectives,
          tech_stack, features, development_process, challenges, solutions, results,
          screenshot_urls, github_url, live_url, featured, sort_order
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18) RETURNING *`,
        [
          d.slug,
          d.title,
          d.tagline,
          d.category,
          d.status,
          d.problem_statement,
          JSON.stringify(d.objectives),
          JSON.stringify(d.tech_stack),
          JSON.stringify(d.features),
          d.development_process,
          d.challenges,
          d.solutions,
          d.results,
          JSON.stringify(d.screenshot_urls),
          d.github_url,
          d.live_url,
          d.featured,
          d.sort_order,
        ]
      );

      res.status(201).json({ project: formatProject(result.rows[0]) });
    } catch (err) {
      next(err);
    }
  }
);

router.put(
  '/admin/projects/:id',
  requireAdmin,
  validateBody(projectSchema),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const d = req.body as z.infer<typeof projectSchema>;

      const conflict = await db.query(
        'SELECT id FROM projects WHERE slug = $1 AND id != $2',
        [d.slug, id]
      );
      if (conflict.rows.length > 0) {
        res.status(409).json({ error: 'Another project already uses this slug' });
        return;
      }

      const result = await db.query(
        `UPDATE projects SET
          slug=$1, title=$2, tagline=$3, category=$4, status=$5,
          problem_statement=$6, objectives=$7, tech_stack=$8, features=$9,
          development_process=$10, challenges=$11, solutions=$12, results=$13,
          screenshot_urls=$14, github_url=$15, live_url=$16, featured=$17,
          sort_order=$18, updated_at=CURRENT_TIMESTAMP
         WHERE id=$19 RETURNING *`,
        [
          d.slug,
          d.title,
          d.tagline,
          d.category,
          d.status,
          d.problem_statement,
          JSON.stringify(d.objectives),
          JSON.stringify(d.tech_stack),
          JSON.stringify(d.features),
          d.development_process,
          d.challenges,
          d.solutions,
          d.results,
          JSON.stringify(d.screenshot_urls),
          d.github_url,
          d.live_url,
          d.featured,
          d.sort_order,
          id,
        ]
      );

      if (result.rows.length === 0) {
        res.status(404).json({ error: 'Project not found' });
        return;
      }
      res.json({ project: formatProject(result.rows[0]) });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/admin/projects/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = await db.query('DELETE FROM projects WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    res.json({ message: 'Project deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
