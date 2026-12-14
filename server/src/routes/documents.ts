import { Router } from 'express';
import { z } from 'zod';
import { db, toBool } from '../db/client.js';
import { requireAdmin } from '../middleware/auth.js';
import { uploadMiddleware } from '../middleware/upload.js';
import { deleteStoredFile, uploadFile } from '../services/storageService.js';

const router = Router();

const ALLOWED_DOC_TYPES = new Set([
  'marksheet',
  'certificate',
  'project_screenshot',
  'profile_photo',
  'resume_override',
  'other',
]);

function formatDoc(row: Record<string, unknown>) {
  return {
    ...row,
    file_size: Number(row.file_size),
    is_public: toBool(row.is_public),
  };
}

router.get('/documents', async (req, res, next) => {
  try {
    const docType = String(req.query.type || '').trim();
    const result = await db.query(
      'SELECT * FROM documents WHERE is_public = $1 ORDER BY uploaded_at DESC, id DESC',
      [true]
    );
    let docs = result.rows.map(formatDoc) as Array<
      ReturnType<typeof formatDoc> & { doc_type: string }
    >;
    if (docType) {
      docs = docs.filter((d) => d.doc_type === docType);
    }
    res.json({ documents: docs });
  } catch (err) {
    next(err);
  }
});

router.get('/admin/documents', requireAdmin, async (_req, res, next) => {
  try {
    const result = await db.query(
      'SELECT * FROM documents ORDER BY uploaded_at DESC, id DESC'
    );
    res.json({ documents: result.rows.map(formatDoc) });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/admin/documents',
  requireAdmin,
  uploadMiddleware.single('file'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'Please select a file to upload' });
        return;
      }

      const title = String(req.body.title || req.file.originalname).trim();
      const docType = String(req.body.doc_type || 'other').trim();
      const isPublic =
        req.body.is_public === undefined
          ? true
          : req.body.is_public === 'true' || req.body.is_public === true;

      if (title.length < 2) {
        res.status(400).json({ error: 'Document title must be at least 2 characters' });
        return;
      }
      if (!ALLOWED_DOC_TYPES.has(docType)) {
        res.status(400).json({ error: 'Invalid document type' });
        return;
      }

      const stored = await uploadFile(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype
      );

      const inserted = await db.query(
        `INSERT INTO documents (
          title, doc_type, file_name, mime_type, file_size, storage_key, public_url, is_public
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
        [
          title,
          docType,
          req.file.originalname,
          req.file.mimetype,
          req.file.size,
          stored.storageKey,
          stored.publicUrl,
          isPublic,
        ]
      );

      res.status(201).json({ document: formatDoc(inserted.rows[0]) });
    } catch (err) {
      next(err);
    }
  }
);

const updateDocSchema = z.object({
  title: z.string().min(2).max(160).optional(),
  is_public: z.boolean().optional(),
});

router.patch('/admin/documents/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const parsed = updateDocSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid update payload' });
      return;
    }

    const existing = await db.query('SELECT * FROM documents WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      res.status(404).json({ error: 'Document not found' });
      return;
    }

    const curr = existing.rows[0];
    const nextTitle = parsed.data.title ?? String(curr.title);
    const nextPublic = parsed.data.is_public ?? toBool(curr.is_public);

    const updated = await db.query(
      'UPDATE documents SET title = $1, is_public = $2 WHERE id = $3 RETURNING *',
      [nextTitle, nextPublic, id]
    );
    res.json({ document: formatDoc(updated.rows[0]) });
  } catch (err) {
    next(err);
  }
});

router.delete('/admin/documents/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await db.query<{ storage_key: string }>(
      'SELECT storage_key FROM documents WHERE id = $1',
      [id]
    );
    if (existing.rows.length === 0) {
      res.status(404).json({ error: 'Document not found' });
      return;
    }

    await deleteStoredFile(existing.rows[0].storage_key);
    await db.query('DELETE FROM documents WHERE id = $1', [id]);
    res.json({ message: 'Document deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
