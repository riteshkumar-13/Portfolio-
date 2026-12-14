import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Download,
  FileText,
  GraduationCap,
  Search,
} from 'lucide-react';
import { apiRequest, isPlaceholderText, resolveAssetUrl } from '@/lib/apiClient';
import {
  AcademicCourse,
  EducationRecord,
  PortfolioDocument,
  SemesterResult,
} from '@/types/portfolio';
import { SEOHead } from '@/components/layout/SEOHead';
import {
  AlertBanner,
  Badge,
  Card,
  EmptyState,
  Skeleton,
} from '@/components/ui/Primitives';
import { SemesterChart } from '@/components/portfolio/SemesterChart';

interface AcademicsResponse {
  education: EducationRecord[];
  semesters: SemesterResult[];
  courses: AcademicCourse[];
}

export default function AcademicsPage() {
  const [data, setData] = useState<AcademicsResponse | null>(null);
  const [docs, setDocs] = useState<PortfolioDocument[]>([]);
  const [search, setSearch] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [acadRes, docsRes] = await Promise.all([
        apiRequest<AcademicsResponse>('/api/academics'),
        apiRequest<{ documents: PortfolioDocument[] }>('/api/documents?type=marksheet'),
      ]);
      setData(acadRes);
      setDocs(docsRes.documents);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load academic records');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const btech = data?.education.find((e) => e.level === 'btech');
  const class12 = data?.education.find((e) => e.level === 'class_12');
  const class10 = data?.education.find((e) => e.level === 'class_10');

  const semesterOptions = useMemo(() => {
    const list = Array.from(new Set((data?.courses ?? []).map((c) => c.semester)));
    return ['All', ...list];
  }, [data]);

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data?.courses ?? []).filter((c) => {
      const matchSem = semesterFilter === 'All' || c.semester === semesterFilter;
      const matchSearch =
        !q ||
        c.course_code.toLowerCase().includes(q) ||
        c.course_name.toLowerCase().includes(q);
      return matchSem && matchSearch;
    });
  }, [data, search, semesterFilter]);

  return (
    <>
      <SEOHead
        title="Education & Academic Records — Ritesh Kumar"
        description="Class 10 (88.20%), Class 12 (74.20%), B.Tech CSE at Dumka Engineering College (2027), semester performance dashboard, and downloadable marksheets."
      />

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6">
        <header className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            Academic Performance Dashboard
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Education Timeline &amp; Verified Records
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            Complete academic profile across Class 10, Class 12, and B.Tech CSE. Missing
            fields and unpublished semester results are explicitly marked as editable
            placeholders and are never fabricated.
          </p>
        </header>

        {error && <AlertBanner type="error" message={error} onRetry={load} />}

        {/* Top Academic KPI Strip */}
        {!loading && data && (
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                B.Tech Current CGPA
              </p>
              <p className="mt-2 font-mono text-3xl font-extrabold text-accent">
                {btech?.current_cgpa
                  ? `${btech.current_cgpa}/${btech.cgpa_scale}`
                  : 'Pending'}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {btech?.current_cgpa ? 'Verified CGPA' : 'Update via Admin Dashboard'}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                Class 12 Score
              </p>
              <p className="mt-2 font-mono text-3xl font-extrabold text-ink">
                {class12?.percentage || '74.20%'}
              </p>
              <p className="mt-1 text-xs text-ink-muted">Higher Secondary</p>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                Class 10 Score
              </p>
              <p className="mt-2 font-mono text-3xl font-extrabold text-ink">
                {class10?.percentage || '88.20%'}
              </p>
              <p className="mt-1 text-xs text-ink-muted">Secondary</p>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                Semesters Recorded
              </p>
              <p className="mt-2 font-mono text-3xl font-extrabold text-ink">
                {data.semesters.length}
              </p>
              <p className="mt-1 text-xs text-ink-muted">Expected Graduation: 2027</p>
            </Card>
          </section>
        )}

        {/* Education Timeline Cards */}
        <section aria-label="Education timeline" className="space-y-5">
          <h2 className="text-xl font-bold text-ink">Education Timeline</h2>
          {loading ? (
            <Skeleton className="h-56 w-full" />
          ) : (
            <div className="space-y-4">
              {(data?.education ?? []).map((edu) => (
                <Card key={edu.id} className="p-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="flex items-start gap-3.5">
                      <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-accent">
                        <GraduationCap className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-lg font-bold text-ink">{edu.degree_or_stream}</h3>
                        <p
                          className={`text-sm font-semibold ${
                            isPlaceholderText(edu.institution)
                              ? 'italic text-amber-500'
                              : 'text-accent'
                          }`}
                        >
                          {edu.institution}
                        </p>
                        {edu.board_or_university && (
                          <p className="mt-0.5 text-xs text-ink-muted">
                            Board / University: {edu.board_or_university}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {edu.percentage && (
                        <Badge variant="success" className="font-mono text-xs px-3 py-1">
                          {edu.percentage}
                        </Badge>
                      )}
                      {edu.current_cgpa && (
                        <Badge variant="accent" className="font-mono text-xs px-3 py-1">
                          CGPA {edu.current_cgpa}/{edu.cgpa_scale}
                        </Badge>
                      )}
                      {edu.marksheet_url && (
                        <a
                          href={resolveAssetUrl(edu.marksheet_url)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-borderc bg-surface px-3 py-1 text-xs font-semibold text-accent hover:bg-surface-muted"
                        >
                          <Download className="h-3 w-3" />
                          Marksheet
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 rounded-xl border border-borderc/70 bg-surface/60 p-4 text-xs sm:grid-cols-4">
                    <div>
                      <span className="text-ink-muted">Admission Year</span>
                      <p className="mt-0.5 font-mono text-ink">
                        {edu.admission_year || '—'}
                      </p>
                    </div>
                    <div>
                      <span className="text-ink-muted">
                        {edu.level === 'btech' ? 'Expected Graduation' : 'Passing Year'}
                      </span>
                      <p className="mt-0.5 font-mono text-ink">
                        {edu.passing_year || '—'}
                      </p>
                    </div>
                    <div>
                      <span className="text-ink-muted">Marks Obtained</span>
                      <p className="mt-0.5 font-mono text-ink">
                        {edu.marks_obtained || '—'}
                      </p>
                    </div>
                    <div>
                      <span className="text-ink-muted">Total Marks</span>
                      <p className="mt-0.5 font-mono text-ink">
                        {edu.total_marks || '—'}
                      </p>
                    </div>
                  </div>

                  {edu.notes && (
                    <p className="mt-3 text-xs text-ink-muted">{edu.notes}</p>
                  )}
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Semester-wise Performance Chart & Result Cards */}
        {!loading && data && (
          <section className="space-y-5">
            <h2 className="text-xl font-bold text-ink">
              B.Tech Semester-Wise SGPA / CGPA
            </h2>
            <SemesterChart semesters={data.semesters} />

            {data.semesters.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {data.semesters.map((sem) => (
                  <Card key={sem.id} className="p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-ink">{sem.semester_label}</h3>
                      <Award className="h-4 w-4 text-accent" aria-hidden="true" />
                    </div>
                    <div className="mt-3 flex items-baseline gap-3">
                      <div>
                        <p className="text-[11px] text-ink-muted">SGPA</p>
                        <p className="font-mono text-2xl font-extrabold text-accent">
                          {sem.sgpa.toFixed(2)}
                        </p>
                      </div>
                      {sem.cgpa !== null && (
                        <div>
                          <p className="text-[11px] text-ink-muted">CGPA</p>
                          <p className="font-mono text-lg font-bold text-ink">
                            {sem.cgpa.toFixed(2)}
                          </p>
                        </div>
                      )}
                    </div>
                    {sem.credits !== null && (
                      <p className="mt-2 text-xs text-ink-muted">
                        Credits: {sem.credits}
                      </p>
                    )}
                    {sem.marksheet_url && (
                      <a
                        href={resolveAssetUrl(sem.marksheet_url)}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download Marksheet
                      </a>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Subject-wise Results Table */}
        <section className="space-y-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-accent" aria-hidden="true" />
              <h2 className="text-xl font-bold text-ink">Subject-Wise Results</h2>
            </div>

            {(data?.courses ?? []).length > 0 && (
              <div className="flex flex-wrap gap-3">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search subject..."
                    aria-label="Search subject results"
                    className="rounded-xl border border-borderc bg-surface-card py-2 pl-9 pr-3 text-sm text-ink focus-ring"
                  />
                </div>
                <select
                  value={semesterFilter}
                  onChange={(e) => setSemesterFilter(e.target.value)}
                  aria-label="Filter by semester"
                  className="rounded-xl border border-borderc bg-surface-card px-3 py-2 text-sm text-ink focus-ring"
                >
                  {semesterOptions.map((s) => (
                    <option key={s} value={s}>
                      {s === 'All' ? 'All Semesters' : s}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {loading ? (
            <Skeleton className="h-44 w-full" />
          ) : (data?.courses ?? []).length === 0 ? (
            <EmptyState
              title="No Subject-Wise Results Added Yet"
              description="Add verified subject marks, grades, and credits in the Admin Dashboard whenever marksheets are available."
            />
          ) : filteredCourses.length === 0 ? (
            <EmptyState
              title="No matching subjects"
              description="Try clearing your search or semester filter."
            />
          ) : (
            <Card className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-borderc bg-surface-muted/60 text-xs uppercase tracking-wider text-ink-muted">
                    <tr>
                      <th className="px-5 py-3.5">Code</th>
                      <th className="px-5 py-3.5">Subject</th>
                      <th className="px-5 py-3.5">Semester</th>
                      <th className="px-5 py-3.5">Credits</th>
                      <th className="px-5 py-3.5">Marks</th>
                      <th className="px-5 py-3.5 text-right">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-borderc/60">
                    {filteredCourses.map((c) => (
                      <tr key={c.id} className="hover:bg-surface-muted/30">
                        <td className="px-5 py-3.5 font-mono text-xs font-semibold text-accent">
                          {c.course_code || '—'}
                        </td>
                        <td className="px-5 py-3.5 font-medium text-ink">
                          {c.course_name}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-ink-muted">
                          {c.semester}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-ink-muted">
                          {c.credits ?? '—'}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-ink">
                          {c.marks_obtained !== null
                            ? `${c.marks_obtained}/${c.max_marks}`
                            : '—'}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Badge variant="success" className="font-mono">
                            {c.grade || '—'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </section>

        {/* Academic Document Gallery (Marksheets) */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-accent" aria-hidden="true" />
            <h2 className="text-xl font-bold text-ink">
              Academic Marksheet Gallery
            </h2>
          </div>

          {docs.length === 0 ? (
            <EmptyState
              title="No Marksheets Uploaded Yet"
              description="Upload Class 10, Class 12, or B.Tech semester marksheets (PDF or images) in the Admin Documents section."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {docs.map((doc) => (
                <Card key={doc.id} className="flex items-center justify-between p-4">
                  <div className="min-w-0 pr-3">
                    <p className="truncate font-semibold text-ink">{doc.title}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {doc.file_name} · {(doc.file_size / 1024).toFixed(0)} KB
                    </p>
                  </div>
                  <a
                    href={resolveAssetUrl(doc.public_url)}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 rounded-xl border border-borderc bg-surface px-3 py-1.5 text-xs font-semibold text-accent hover:bg-surface-muted"
                  >
                    Download
                  </a>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
