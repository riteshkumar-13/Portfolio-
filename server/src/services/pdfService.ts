import PDFDocument from 'pdfkit';
import { db, parseJsonArray } from '../db/client.js';

interface ProfileRow {
  full_name: string;
  headline: string;
  short_intro: string;
  career_goal: string;
  location: string;
  email: string;
  phone: string;
  github_url: string;
  linkedin_url: string;
  website_url: string;
}

interface EducationRow {
  level: string;
  institution: string;
  board_or_university: string;
  degree_or_stream: string;
  admission_year: string;
  passing_year: string;
  percentage: string;
  current_cgpa: string;
  cgpa_scale: string;
}

interface ExperienceRow {
  company: string;
  role: string;
  employment_type: string;
  location: string;
  duration: string;
  work_description: string;
  responsibilities: unknown;
  tech_stack: unknown;
}

interface ProjectRow {
  title: string;
  tagline: string;
  status: string;
  results: string;
  tech_stack: unknown;
}

interface SkillRow {
  name: string;
  category: string;
  status: string;
}

interface CertificationRow {
  title: string;
  issuer: string;
  issue_date: string;
  category: string;
}

function isPlaceholder(val: string | undefined | null): boolean {
  if (!val) return true;
  return val.trim().startsWith('[') && val.trim().endsWith(']');
}

function drawSectionHeading(doc: PDFKit.PDFDocument, title: string): void {
  doc.moveDown(0.5);
  doc
    .font('Helvetica-Bold')
    .fontSize(10.5)
    .fillColor('#1D4ED8')
    .text(title.toUpperCase(), { characterSpacing: 0.8 });
  const y = doc.y + 2;
  doc
    .strokeColor('#CBD5E1')
    .lineWidth(0.75)
    .moveTo(46, y)
    .lineTo(doc.page.width - 46, y)
    .stroke();
  doc.moveDown(0.35);
}

export async function generateResumePdf(): Promise<Buffer> {
  const [profileRes, eduRes, expRes, projRes, skillRes, certRes] =
    await Promise.all([
      db.query<ProfileRow>('SELECT * FROM profile WHERE id = 1'),
      db.query<EducationRow>(
        'SELECT * FROM education_records ORDER BY sort_order ASC, id ASC'
      ),
      db.query<ExperienceRow>(
        'SELECT * FROM experiences ORDER BY sort_order ASC, id ASC'
      ),
      db.query<ProjectRow>(
        'SELECT * FROM projects ORDER BY featured DESC, sort_order ASC, id DESC'
      ),
      db.query<SkillRow>(
        'SELECT name, category, status FROM skills ORDER BY sort_order ASC, id ASC'
      ),
      db.query<CertificationRow>(
        'SELECT title, issuer, issue_date, category FROM certifications ORDER BY sort_order ASC, id ASC'
      ),
    ]);

  const profile = profileRes.rows[0] ?? {
    full_name: 'Ritesh Kumar',
    headline: 'B.Tech CSE Undergraduate',
    short_intro: '',
    career_goal: '',
    location: '',
    email: '',
    phone: '',
    github_url: '',
    linkedin_url: '',
    website_url: '',
  };

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'LETTER',
      margins: { top: 38, bottom: 38, left: 46, right: 46 },
      info: {
        Title: `${profile.full_name} - Resume`,
        Author: profile.full_name,
        Subject: profile.headline,
      },
    });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Header
    doc
      .font('Helvetica-Bold')
      .fontSize(20)
      .fillColor('#0F172A')
      .text(profile.full_name);

    doc
      .font('Helvetica')
      .fontSize(10.5)
      .fillColor('#1D4ED8')
      .text(profile.headline);

    const contactParts = [
      !isPlaceholder(profile.location) ? profile.location : '',
      !isPlaceholder(profile.email) ? profile.email : '',
      !isPlaceholder(profile.phone) ? profile.phone : '',
      profile.github_url ? profile.github_url.replace(/^https?:\/\//, '') : '',
      profile.linkedin_url ? profile.linkedin_url.replace(/^https?:\/\//, '') : '',
    ].filter(Boolean);

    if (contactParts.length > 0) {
      doc
        .moveDown(0.2)
        .font('Helvetica')
        .fontSize(8.8)
        .fillColor('#475569')
        .text(contactParts.join('  •  '));
    }

    // Professional Summary
    if (profile.short_intro || profile.career_goal) {
      drawSectionHeading(doc, 'Professional Summary');
      doc
        .font('Helvetica')
        .fontSize(9.4)
        .fillColor('#1E293B')
        .text(
          [profile.short_intro, profile.career_goal].filter(Boolean).join(' '),
          { lineGap: 2 }
        );
    }

    // Education
    if (eduRes.rows.length > 0) {
      drawSectionHeading(doc, 'Education');
      for (const edu of eduRes.rows) {
        const inst = isPlaceholder(edu.institution)
          ? edu.degree_or_stream
          : edu.institution;
        const metric = edu.current_cgpa
          ? `CGPA: ${edu.current_cgpa}/${edu.cgpa_scale}`
          : edu.percentage
            ? `Score: ${edu.percentage}`
            : '';
        const yearText = !isPlaceholder(edu.passing_year)
          ? edu.level === 'btech'
            ? `Expected ${edu.passing_year}`
            : edu.passing_year
          : '';

        doc
          .font('Helvetica-Bold')
          .fontSize(9.8)
          .fillColor('#0F172A')
          .text(inst, { continued: Boolean(yearText) });
        if (yearText) {
          doc
            .font('Helvetica')
            .fontSize(8.8)
            .fillColor('#64748B')
            .text(`  |  ${yearText}`);
        }
        doc
          .font('Helvetica')
          .fontSize(9.2)
          .fillColor('#334155')
          .text(
            [edu.degree_or_stream, metric].filter(Boolean).join('  •  ')
          );
        doc.moveDown(0.15);
      }
    }

    // Technical Skills (No fake percentages)
    if (skillRes.rows.length > 0) {
      drawSectionHeading(doc, 'Technical Skills');
      const grouped = new Map<string, string[]>();
      for (const s of skillRes.rows) {
        const list = grouped.get(s.category) ?? [];
        list.push(s.status === 'learning' ? `${s.name} (In Progress)` : s.name);
        grouped.set(s.category, list);
      }
      for (const [cat, items] of grouped.entries()) {
        doc
          .font('Helvetica-Bold')
          .fontSize(9.1)
          .fillColor('#0F172A')
          .text(`${cat}: `, { continued: true })
          .font('Helvetica')
          .fillColor('#334155')
          .text(items.join(', '));
      }
    }

    // Experience & Internships
    if (expRes.rows.length > 0) {
      drawSectionHeading(doc, 'Experience & Internships');
      for (const exp of expRes.rows) {
        const dur = !isPlaceholder(exp.duration) ? `  |  ${exp.duration}` : '';
        doc
          .font('Helvetica-Bold')
          .fontSize(9.8)
          .fillColor('#0F172A')
          .text(`${exp.role} — ${exp.company}`, { continued: Boolean(dur) });
        if (dur) {
          doc
            .font('Helvetica')
            .fontSize(8.8)
            .fillColor('#64748B')
            .text(dur);
        }
        const stack = parseJsonArray(exp.tech_stack);
        if (stack.length > 0) {
          doc
            .font('Helvetica')
            .fontSize(8.5)
            .fillColor('#1D4ED8')
            .text(`Technologies: ${stack.join(', ')}`);
        }
        if (exp.work_description) {
          doc
            .font('Helvetica')
            .fontSize(9)
            .fillColor('#334155')
            .text(exp.work_description.replace(/^\[Editable in Admin\]\s*/i, ''));
        }
        const bullets = parseJsonArray(exp.responsibilities).filter(
          (b) => !isPlaceholder(b)
        );
        for (const b of bullets) {
          doc
            .font('Helvetica')
            .fontSize(9)
            .fillColor('#1E293B')
            .text(`•  ${b}`, { indent: 10 });
        }
        doc.moveDown(0.2);
      }
    }

    // Projects (respecting Completed / In Progress / Planned status)
    if (projRes.rows.length > 0) {
      drawSectionHeading(doc, 'Projects');
      for (const proj of projRes.rows) {
        const stack = parseJsonArray(proj.tech_stack).join(', ');
        const statusLabel =
          proj.status === 'in_progress'
            ? ' (In Progress)'
            : proj.status === 'planned'
              ? ' (Planned)'
              : '';
        doc
          .font('Helvetica-Bold')
          .fontSize(9.6)
          .fillColor('#0F172A')
          .text(`${proj.title}${statusLabel}`, { continued: Boolean(stack) });
        if (stack) {
          doc
            .font('Helvetica')
            .fontSize(8.5)
            .fillColor('#1D4ED8')
            .text(`  [${stack}]`);
        }
        doc
          .font('Helvetica')
          .fontSize(9)
          .fillColor('#334155')
          .text(proj.tagline);
        if (proj.results && !proj.results.startsWith('[')) {
          doc
            .font('Helvetica')
            .fontSize(8.8)
            .fillColor('#1E293B')
            .text(`•  ${proj.results}`, { indent: 10 });
        }
        doc.moveDown(0.2);
      }
    }

    // Certifications & Achievements
    if (certRes.rows.length > 0) {
      drawSectionHeading(doc, 'Certifications & Achievements');
      for (const cert of certRes.rows) {
        const datePart = !isPlaceholder(cert.issue_date)
          ? ` (${cert.issue_date})`
          : '';
        doc
          .font('Helvetica')
          .fontSize(9)
          .fillColor('#1E293B')
          .text(`•  ${cert.title} — ${cert.issuer}${datePart}`);
      }
    }

    doc.end();
  });
}
