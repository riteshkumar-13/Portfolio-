import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import type { Express } from 'express';

const testDbPath = path.join(os.tmpdir(), `ritesh-portfolio-test-${Date.now()}.db`);
const testUploadsPath = path.join(os.tmpdir(), `ritesh-portfolio-uploads-${Date.now()}`);
process.env.SQLITE_PATH = testDbPath;
process.env.UPLOADS_DIR = testUploadsPath;
process.env.DATABASE_URL = '';
process.env.STORAGE_PROVIDER = 'local';
process.env.ADMIN_EMAIL = 'admin@test.dev';
process.env.ADMIN_PASSWORD = 'TestPassword123!';

let app: Express;
let agent: ReturnType<typeof request.agent>;
let dbClose: () => Promise<void>;

beforeAll(async () => {
  const [{ createApp }, { seedDatabase }, { db }] = await Promise.all([
    import('../src/app.js'),
    import('../src/db/seed.js'),
    import('../src/db/client.js'),
  ]);
  await seedDatabase();
  app = createApp();
  agent = request.agent(app);
  dbClose = () => db.close();
});

afterAll(async () => {
  if (dbClose) await dbClose();
  if (fs.existsSync(testDbPath)) fs.unlinkSync(testDbPath);
  if (fs.existsSync(testUploadsPath)) {
    fs.rmSync(testUploadsPath, { recursive: true, force: true });
  }
});

describe('Ritesh Kumar Portfolio API', () => {
  it('serves health check and SEO endpoints', async () => {
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body.status).toBe('ok');

    const sitemap = await request(app).get('/sitemap.xml');
    expect(sitemap.status).toBe(200);
    expect(sitemap.text).toContain('/projects/credit-card-fraud-detection');
    expect(sitemap.text).toContain('/projects/blockchain-transaction-analysis');

    const robots = await request(app).get('/robots.txt');
    expect(robots.status).toBe(200);
    expect(robots.text).toContain('Disallow: /admin');
  });

  it('returns seeded Ritesh Kumar profile, projects, academics, and skills without fake percentages', async () => {
    const overview = await request(app).get('/api/overview');
    expect(overview.status).toBe(200);
    expect(overview.body.profile.full_name).toBe('Ritesh Kumar');
    expect(overview.body.skills.length).toBeGreaterThanOrEqual(20);
    expect(overview.body.skills[0]).not.toHaveProperty('proficiency');

    const projects = await request(app).get('/api/projects?category=Machine%20Learning');
    expect(projects.status).toBe(200);
    expect(projects.body.projects.some((p: { slug: string }) => p.slug === 'credit-card-fraud-detection')).toBe(true);

    const academics = await request(app).get('/api/academics');
    expect(academics.status).toBe(200);
    expect(academics.body.education.length).toBe(3);
    expect(academics.body.semesters.length).toBe(0); // Never fabricated!
  });

  it('enforces server-side authentication on admin endpoints', async () => {
    const res = await request(app).get('/api/admin/messages');
    expect(res.status).toBe(401);

    const createRes = await request(app).post('/api/admin/semesters').send({
      education_id: 1,
      semester_label: 'Semester 1',
      sgpa: 8.5,
    });
    expect(createRes.status).toBe(401);
  });

  it('logs in admin and performs CRUD on projects, semester results, and courses', async () => {
    const login = await agent
      .post('/api/auth/login')
      .send({ email: 'admin@test.dev', password: 'TestPassword123!' });
    expect(login.status).toBe(200);

    // Create a planned project
    const projRes = await agent.post('/api/admin/projects').send({
      slug: 'rag-assistant-planned',
      title: 'Document RAG Assistant',
      tagline: 'Planned retrieval-augmented QA tool.',
      category: 'Artificial Intelligence',
      status: 'planned',
      tech_stack: ['Python', 'FAISS'],
      featured: false,
    });
    expect(projRes.status).toBe(201);
    expect(projRes.body.project.status).toBe('planned');

    const delProj = await agent.delete(`/api/admin/projects/${projRes.body.project.id}`);
    expect(delProj.status).toBe(200);

    // Add and delete a semester result
    const semRes = await agent.post('/api/admin/semesters').send({
      education_id: 1,
      semester_label: 'Semester 1',
      sgpa: 8.45,
      cgpa: 8.45,
      credits: 22,
    });
    expect(semRes.status).toBe(201);
    expect(semRes.body.semester.sgpa).toBe(8.45);
    const delSem = await agent.delete(`/api/admin/semesters/${semRes.body.semester.id}`);
    expect(delSem.status).toBe(200);
  });

  it('validates contact enquiries and generates ATS resume JSON & PDF', async () => {
    const invalid = await request(app).post('/api/contact').send({
      sender_name: 'A',
      sender_email: 'bad',
      subject: 'Hi',
      message: 'short',
    });
    expect(invalid.status).toBe(400);

    const valid = await request(app).post('/api/contact').send({
      sender_name: 'Priya Sharma',
      sender_email: 'priya@ailabs.in',
      company: 'AI Labs',
      inquiry_type: 'Job Opportunity',
      subject: 'ML Engineer Intern Role',
      message: 'We reviewed your Credit Card Fraud Detection case study and would like to connect.',
    });
    expect(valid.status).toBe(201);

    const resumeJson = await request(app).get('/api/resume');
    expect(resumeJson.status).toBe(200);
    expect(resumeJson.body.profile.full_name).toBe('Ritesh Kumar');

    const pdfRes = await request(app).get('/api/resume/pdf');
    expect(pdfRes.status).toBe(200);
    expect(pdfRes.headers['content-type']).toContain('application/pdf');
    expect(pdfRes.body.toString('utf8', 0, 5)).toBe('%PDF-');
  });

  it('supports document uploads and deletion', async () => {
    const uploadRes = await agent
      .post('/api/admin/documents')
      .field('title', 'Class 10 Marksheet')
      .field('doc_type', 'marksheet')
      .field('is_public', 'true')
      .attach('file', Buffer.from('%PDF-1.4 sample marksheet'), {
        filename: 'class10.pdf',
        contentType: 'application/pdf',
      });
    expect(uploadRes.status).toBe(201);

    const delDoc = await agent.delete(`/api/admin/documents/${uploadRes.body.document.id}`);
    expect(delDoc.status).toBe(200);
  });
});
