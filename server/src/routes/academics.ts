import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/client.js';
import { requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

const educationSchema = z.object({
  level: z.enum(['class_10', 'class_12', 'btech', 'other']).default('other'),
  institution: z.string().min(2).max(200),
  board_or_university: z.string().max(200).optional().default(''),
  degree_or_stream: z.string().min(2).max(200),
  admission_year: z.string().max(40).optional().default(''),
  passing_year: z.string().max(40).optional().default(''),
  percentage: z.string().max(30).optional().default(''),
  marks_obtained: z.string().max(40).optional().default(''),
  total_marks: z.string().max(40).optional().default(''),
  current_cgpa: z.string().max(20).optional().default(''),
  cgpa_scale: z.string().max(20).optional().default('10.0'),
  marksheet_url: z.string().max(500).optional().default(''),
  notes: z.string().max(2000).optional().default(''),
  sort_order: z.coerce.number().int().default(0),
});

const semesterSchema = z.object({
  education_id: z.coerce.number().int().positive(),
  semester_label: z.string().min(2).max(60),
  sgpa: z.coerce.number().min(0).max(10),
  cgpa: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().min(0).max(10).nullable()
  ),
  credits: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().min(0).max(60).nullable()
  ),
  marksheet_url: z.string().max(500).optional().default(''),
  notes: z.string().max(1000).optional().default(''),
  sort_order: z.coerce.number().int().default(0),
});

const courseSchema = z.object({
  education_id: z.coerce.number().int().positive(),
  course_code: z.string().max(40).optional().default(''),
  course_name: z.string().min(2).max(160),
  semester: z.string().min(2).max(60),
  credits: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().min(0).max(20).nullable()
  ),
  marks_obtained: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().min(0).max(1000).nullable()
  ),
  max_marks: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? 100 : Number(v)),
    z.number().min(1).max(1000)
  ),
  grade: z.string().max(20).optional().default(''),
  grade_points: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().min(0).max(10).nullable()
  ),
  notes: z.string().max(1000).optional().default(''),
});

router.get('/academics', async (_req, res, next) => {
  try {
    const [eduRes, semRes, courseRes] = await Promise.all([
      db.query('SELECT * FROM education_records ORDER BY sort_order ASC, id ASC'),
      db.query('SELECT * FROM semester_results ORDER BY sort_order ASC, id ASC'),
      db.query('SELECT * FROM academic_courses ORDER BY semester ASC, id ASC'),
    ]);

    const semesters = semRes.rows.map((s) => ({
      ...s,
      sgpa: Number(s.sgpa),
      cgpa: s.cgpa !== null && s.cgpa !== undefined ? Number(s.cgpa) : null,
      credits: s.credits !== null && s.credits !== undefined ? Number(s.credits) : null,
    }));

    const courses = courseRes.rows.map((c) => ({
      ...c,
      credits: c.credits !== null && c.credits !== undefined ? Number(c.credits) : null,
      marks_obtained:
        c.marks_obtained !== null && c.marks_obtained !== undefined
          ? Number(c.marks_obtained)
          : null,
      max_marks: Number(c.max_marks ?? 100),
      grade_points:
        c.grade_points !== null && c.grade_points !== undefined
          ? Number(c.grade_points)
          : null,
    }));

    res.json({
      education: eduRes.rows,
      semesters,
      courses,
    });
  } catch (err) {
    next(err);
  }
});

// Education CRUD
router.post(
  '/admin/education',
  requireAdmin,
  validateBody(educationSchema),
  async (req, res, next) => {
    try {
      const d = req.body as z.infer<typeof educationSchema>;
      const result = await db.query(
        `INSERT INTO education_records (
          level, institution, board_or_university, degree_or_stream, admission_year, passing_year,
          percentage, marks_obtained, total_marks, current_cgpa, cgpa_scale, marksheet_url, notes, sort_order
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`,
        [
          d.level,
          d.institution,
          d.board_or_university,
          d.degree_or_stream,
          d.admission_year,
          d.passing_year,
          d.percentage,
          d.marks_obtained,
          d.total_marks,
          d.current_cgpa,
          d.cgpa_scale,
          d.marksheet_url,
          d.notes,
          d.sort_order,
        ]
      );
      res.status(201).json({ education: result.rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

router.put(
  '/admin/education/:id',
  requireAdmin,
  validateBody(educationSchema),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const d = req.body as z.infer<typeof educationSchema>;
      const result = await db.query(
        `UPDATE education_records SET
          level=$1, institution=$2, board_or_university=$3, degree_or_stream=$4,
          admission_year=$5, passing_year=$6, percentage=$7, marks_obtained=$8,
          total_marks=$9, current_cgpa=$10, cgpa_scale=$11, marksheet_url=$12,
          notes=$13, sort_order=$14
         WHERE id=$15 RETURNING *`,
        [
          d.level,
          d.institution,
          d.board_or_university,
          d.degree_or_stream,
          d.admission_year,
          d.passing_year,
          d.percentage,
          d.marks_obtained,
          d.total_marks,
          d.current_cgpa,
          d.cgpa_scale,
          d.marksheet_url,
          d.notes,
          d.sort_order,
          id,
        ]
      );
      if (result.rows.length === 0) {
        res.status(404).json({ error: 'Education record not found' });
        return;
      }
      res.json({ education: result.rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/admin/education/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = await db.query('DELETE FROM education_records WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      res.status(404).json({ error: 'Education record not found' });
      return;
    }
    res.json({ message: 'Education record deleted' });
  } catch (err) {
    next(err);
  }
});

// Semester Results CRUD
router.post(
  '/admin/semesters',
  requireAdmin,
  validateBody(semesterSchema),
  async (req, res, next) => {
    try {
      const d = req.body as z.infer<typeof semesterSchema>;
      const result = await db.query(
        `INSERT INTO semester_results (
          education_id, semester_label, sgpa, cgpa, credits, marksheet_url, notes, sort_order
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
        [
          d.education_id,
          d.semester_label,
          d.sgpa,
          d.cgpa,
          d.credits,
          d.marksheet_url,
          d.notes,
          d.sort_order,
        ]
      );
      const row = result.rows[0];
      res.status(201).json({
        semester: {
          ...row,
          sgpa: Number(row.sgpa),
          cgpa: row.cgpa !== null ? Number(row.cgpa) : null,
          credits: row.credits !== null ? Number(row.credits) : null,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.put(
  '/admin/semesters/:id',
  requireAdmin,
  validateBody(semesterSchema),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const d = req.body as z.infer<typeof semesterSchema>;
      const result = await db.query(
        `UPDATE semester_results SET
          education_id=$1, semester_label=$2, sgpa=$3, cgpa=$4, credits=$5,
          marksheet_url=$6, notes=$7, sort_order=$8
         WHERE id=$9 RETURNING *`,
        [
          d.education_id,
          d.semester_label,
          d.sgpa,
          d.cgpa,
          d.credits,
          d.marksheet_url,
          d.notes,
          d.sort_order,
          id,
        ]
      );
      if (result.rows.length === 0) {
        res.status(404).json({ error: 'Semester result not found' });
        return;
      }
      const row = result.rows[0];
      res.json({
        semester: {
          ...row,
          sgpa: Number(row.sgpa),
          cgpa: row.cgpa !== null ? Number(row.cgpa) : null,
          credits: row.credits !== null ? Number(row.credits) : null,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/admin/semesters/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = await db.query('DELETE FROM semester_results WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      res.status(404).json({ error: 'Semester result not found' });
      return;
    }
    res.json({ message: 'Semester result deleted' });
  } catch (err) {
    next(err);
  }
});

// Subject-wise Results CRUD
router.post(
  '/admin/courses',
  requireAdmin,
  validateBody(courseSchema),
  async (req, res, next) => {
    try {
      const d = req.body as z.infer<typeof courseSchema>;
      const result = await db.query(
        `INSERT INTO academic_courses (
          education_id, course_code, course_name, semester, credits, marks_obtained, max_marks, grade, grade_points, notes
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
        [
          d.education_id,
          d.course_code,
          d.course_name,
          d.semester,
          d.credits,
          d.marks_obtained,
          d.max_marks,
          d.grade,
          d.grade_points,
          d.notes,
        ]
      );
      const row = result.rows[0];
      res.status(201).json({
        course: {
          ...row,
          credits: row.credits !== null ? Number(row.credits) : null,
          marks_obtained: row.marks_obtained !== null ? Number(row.marks_obtained) : null,
          max_marks: Number(row.max_marks ?? 100),
          grade_points: row.grade_points !== null ? Number(row.grade_points) : null,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.put(
  '/admin/courses/:id',
  requireAdmin,
  validateBody(courseSchema),
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const d = req.body as z.infer<typeof courseSchema>;
      const result = await db.query(
        `UPDATE academic_courses SET
          education_id=$1, course_code=$2, course_name=$3, semester=$4, credits=$5,
          marks_obtained=$6, max_marks=$7, grade=$8, grade_points=$9, notes=$10
         WHERE id=$11 RETURNING *`,
        [
          d.education_id,
          d.course_code,
          d.course_name,
          d.semester,
          d.credits,
          d.marks_obtained,
          d.max_marks,
          d.grade,
          d.grade_points,
          d.notes,
          id,
        ]
      );
      if (result.rows.length === 0) {
        res.status(404).json({ error: 'Course not found' });
        return;
      }
      const row = result.rows[0];
      res.json({
        course: {
          ...row,
          credits: row.credits !== null ? Number(row.credits) : null,
          marks_obtained: row.marks_obtained !== null ? Number(row.marks_obtained) : null,
          max_marks: Number(row.max_marks ?? 100),
          grade_points: row.grade_points !== null ? Number(row.grade_points) : null,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/admin/courses/:id', requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const result = await db.query('DELETE FROM academic_courses WHERE id = $1', [id]);
    if (result.rowCount === 0) {
      res.status(404).json({ error: 'Course not found' });
      return;
    }
    res.json({ message: 'Course deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
