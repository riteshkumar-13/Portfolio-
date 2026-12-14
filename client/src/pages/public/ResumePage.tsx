import { useCallback, useEffect, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { apiRequest, buildApiUrl, isPlaceholderText } from '@/lib/apiClient';
import {
  Certification,
  EducationRecord,
  Experience,
  Profile,
  Project,
  Skill,
} from '@/types/portfolio';
import { SEOHead } from '@/components/layout/SEOHead';
import { AlertBanner, Button, Skeleton } from '@/components/ui/Primitives';

interface ResumeData {
  profile: Profile | null;
  education: EducationRecord[];
  skills: Skill[];
  experiences: Experience[];
  projects: Project[];
  certifications: Certification[];
}

export default function ResumePage() {
  const [data, setData] = useState<ResumeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<ResumeData>('/api/resume');
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load resume');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const profile = data?.profile;

  const groupedSkills = new Map<string, string[]>();
  for (const s of data?.skills ?? []) {
    const list = groupedSkills.get(s.category) ?? [];
    list.push(s.status === 'learning' ? `${s.name} (Learning)` : s.name);
    groupedSkills.set(s.category, list);
  }

  return (
    <>
      <SEOHead
        title="Resume — Ritesh Kumar"
        description="ATS-friendly interactive and downloadable PDF resume for Ritesh Kumar, dynamically compiled from database records."
      />

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-accent">
              ATS-Friendly Digital Resume
            </p>
            <h1 className="mt-0.5 text-2xl font-extrabold text-ink">
              Dynamic Resume Preview
            </h1>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print Resume
            </Button>
            <a
              href={buildApiUrl('/api/resume/pdf')}
              download
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download PDF
            </a>
          </div>
        </div>

        {error && <AlertBanner type="error" message={error} onRetry={load} />}

        {loading ? (
          <Skeleton className="h-[720px] w-full" />
        ) : (
          profile && (
            <div className="print-sheet rounded-2xl border border-borderc bg-white p-8 text-slate-900 shadow-soft sm:p-10">
              {/* Resume Header */}
              <header className="border-b border-slate-300 pb-4">
                <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
                  {profile.full_name}
                </h2>
                <p className="mt-1 text-sm font-semibold text-blue-700">
                  {profile.headline}
                </p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                  {!isPlaceholderText(profile.location) && profile.location && (
                    <span>{profile.location}</span>
                  )}
                  {!isPlaceholderText(profile.email) && profile.email && (
                    <span>{profile.email}</span>
                  )}
                  {!isPlaceholderText(profile.phone) && profile.phone && (
                    <span>{profile.phone}</span>
                  )}
                  {profile.github_url && (
                    <span>{profile.github_url.replace(/^https?:\/\//, '')}</span>
                  )}
                  {profile.linkedin_url && (
                    <span>{profile.linkedin_url.replace(/^https?:\/\//, '')}</span>
                  )}
                </div>
              </header>

              {/* Professional Summary */}
              <section className="mt-5">
                <h3 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-blue-700">
                  Professional Summary
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-800">
                  {profile.short_intro} {profile.career_goal}
                </p>
              </section>

              {/* Education */}
              <section className="mt-5">
                <h3 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-blue-700">
                  Education
                </h3>
                <div className="mt-2.5 space-y-2.5">
                  {data!.education.map((edu) => (
                    <div
                      key={edu.id}
                      className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {isPlaceholderText(edu.institution)
                            ? edu.degree_or_stream
                            : edu.institution}
                        </p>
                        <p className="text-xs text-slate-700">
                          {edu.degree_or_stream}
                          {edu.current_cgpa
                            ? ` • CGPA: ${edu.current_cgpa}/${edu.cgpa_scale}`
                            : edu.percentage
                              ? ` • Score: ${edu.percentage}`
                              : ''}
                        </p>
                      </div>
                      {!isPlaceholderText(edu.passing_year) && edu.passing_year && (
                        <span className="font-mono text-xs text-slate-600">
                          {edu.level === 'btech'
                            ? `Expected ${edu.passing_year}`
                            : edu.passing_year}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* Technical Skills */}
              <section className="mt-5">
                <h3 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-blue-700">
                  Technical Skills
                </h3>
                <div className="mt-2.5 space-y-1.5 text-xs text-slate-800">
                  {Array.from(groupedSkills.entries()).map(([cat, list]) => (
                    <p key={cat}>
                      <strong className="text-slate-900">{cat}:</strong> {list.join(', ')}
                    </p>
                  ))}
                </div>
              </section>

              {/* Experience & Internships */}
              <section className="mt-5">
                <h3 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-blue-700">
                  Internship Experience
                </h3>
                <div className="mt-2.5 space-y-3">
                  {data!.experiences.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900">
                          {exp.role} — {exp.company}
                        </p>
                        {!isPlaceholderText(exp.duration) && exp.duration && (
                          <span className="font-mono text-xs text-slate-600">
                            {exp.duration}
                          </span>
                        )}
                      </div>
                      {exp.tech_stack.length > 0 && (
                        <p className="text-xs text-blue-700">
                          Technologies: {exp.tech_stack.join(', ')}
                        </p>
                      )}
                      {exp.work_description && (
                        <p className="mt-1 text-xs text-slate-700">
                          {exp.work_description.replace(/^\[Editable in Admin\]\s*/i, '')}
                        </p>
                      )}
                      {exp.responsibilities.filter((r) => !isPlaceholderText(r)).length >
                        0 && (
                        <ul className="mt-1 list-disc pl-5 text-xs text-slate-700">
                          {exp.responsibilities
                            .filter((r) => !isPlaceholderText(r))
                            .map((r, i) => (
                              <li key={i}>{r}</li>
                            ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* Projects */}
              <section className="mt-5">
                <h3 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-blue-700">
                  Projects
                </h3>
                <div className="mt-2.5 space-y-3">
                  {data!.projects.map((proj) => (
                    <div key={proj.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900">
                          {proj.title}
                          {proj.status !== 'completed' && (
                            <span className="ml-1.5 text-xs font-normal text-slate-600">
                              ({proj.status === 'in_progress' ? 'In Progress' : 'Planned'})
                            </span>
                          )}
                        </p>
                        <span className="font-mono text-[11px] text-slate-600">
                          {proj.tech_stack.join(', ')}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-700">{proj.tagline}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Certifications & Achievements */}
              {data!.certifications.length > 0 && (
                <section className="mt-5">
                  <h3 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-blue-700">
                    Certifications &amp; Achievements
                  </h3>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-800">
                    {data!.certifications.map((cert) => (
                      <li key={cert.id}>
                        <strong>{cert.title}</strong> — {cert.issuer}
                        {!isPlaceholderText(cert.issue_date) && cert.issue_date
                          ? ` (${cert.issue_date})`
                          : ''}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )
        )}
      </div>
    </>
  );
}
