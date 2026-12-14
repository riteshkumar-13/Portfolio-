import { Router } from 'express';
import { db, parseJsonArray, toBool } from '../db/client.js';
import { generateResumePdf } from '../services/pdfService.js';
import { readStoredFileBuffer } from '../services/storageService.js';

const router = Router();

router.get('/resume', async (_req, res, next) => {
  try {
    const [profileRes, eduRes, skillsRes, expRes, projRes, certsRes] =
      await Promise.all([
        db.query('SELECT * FROM profile WHERE id = 1'),
        db.query('SELECT * FROM education_records ORDER BY sort_order ASC, id ASC'),
        db.query('SELECT * FROM skills ORDER BY sort_order ASC, id ASC'),
        db.query('SELECT * FROM experiences ORDER BY sort_order ASC, id ASC'),
        db.query('SELECT * FROM projects ORDER BY featured DESC, sort_order ASC, id DESC'),
        db.query('SELECT * FROM certifications ORDER BY sort_order ASC, id ASC'),
      ]);

    const rawProfile = profileRes.rows[0];
    const profile = rawProfile
      ? {
          ...rawProfile,
          career_roles: parseJsonArray(rawProfile.career_roles),
          willing_to_work_on: parseJsonArray(rawProfile.willing_to_work_on),
        }
      : null;

    res.json({
      profile,
      education: eduRes.rows,
      skills: skillsRes.rows,
      experiences: expRes.rows.map((e) => ({
        ...e,
        responsibilities: parseJsonArray(e.responsibilities),
        tech_stack: parseJsonArray(e.tech_stack),
      })),
      projects: projRes.rows.map((p) => ({
        ...p,
        featured: toBool(p.featured),
        objectives: parseJsonArray(p.objectives),
        tech_stack: parseJsonArray(p.tech_stack),
        features: parseJsonArray(p.features),
        screenshot_urls: parseJsonArray(p.screenshot_urls),
      })),
      certifications: certsRes.rows,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/resume/pdf', async (req, res, next) => {
  try {
    const mode = String(req.query.mode || 'auto');

    if (mode !== 'generated') {
      const override = await db.query<{
        storage_key: string;
        file_name: string;
        mime_type: string;
      }>(
        `SELECT storage_key, file_name, mime_type FROM documents
         WHERE doc_type = 'resume_override' AND is_public = $1
         ORDER BY uploaded_at DESC LIMIT 1`,
        [true]
      );

      if (override.rows.length > 0) {
        const file = override.rows[0];
        const buffer = await readStoredFileBuffer(file.storage_key);
        if (buffer) {
          res.setHeader('Content-Type', file.mime_type || 'application/pdf');
          res.setHeader(
            'Content-Disposition',
            `attachment; filename="${file.file_name}"`
          );
          res.send(buffer);
          return;
        }
      }
    }

    const profileRes = await db.query<{ full_name: string }>(
      'SELECT full_name FROM profile WHERE id = 1'
    );
    const rawName = profileRes.rows[0]?.full_name || 'Ritesh-Kumar';
    const safeName = rawName.replace(/[^a-zA-Z0-9]+/g, '-');

    const pdfBuffer = await generateResumePdf();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${safeName}-Resume.pdf"`
    );
    res.setHeader('Cache-Control', 'no-store');
    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
});

export default router;
