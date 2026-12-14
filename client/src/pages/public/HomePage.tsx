import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Download,
  FileText,
  FolderKanban,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  Rocket,
  Sparkles,
  User,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { apiRequest, buildApiUrl, resolveAssetUrl } from '@/lib/apiClient';
import {
  Certification,
  EducationRecord,
  Experience,
  Profile,
  Project,
  Skill,
} from '@/types/portfolio';
import { SEOHead } from '@/components/layout/SEOHead';
import { AlertBanner, Badge, Card, Skeleton } from '@/components/ui/Primitives';
import { ProjectCard } from '@/components/portfolio/ProjectCard';
import { SkillGrid } from '@/components/portfolio/SkillGrid';
import { ExperienceCard } from '@/components/portfolio/ExperienceCard';

interface OverviewResponse {
  profile: Profile | null;
  featuredProjects: Project[];
  skills: Skill[];
  education: EducationRecord[];
  experiences: Experience[];
  certifications: Certification[];
}

export default function HomePage() {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<OverviewResponse>('/api/overview');
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load portfolio');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const profile = data?.profile;
  const btech = data?.education.find((e) => e.level === 'btech');
  const class12 = data?.education.find((e) => e.level === 'class_12');
  const class10 = data?.education.find((e) => e.level === 'class_10');

  return (
    <>
      <SEOHead
        title={
          profile
            ? `${profile.full_name} — ${profile.headline}`
            : 'Ritesh Kumar — Portfolio & Digital Resume'
        }
        description={
          profile?.short_intro ||
          'Personal engineering portfolio, academic profile, AI/ML & Data Science projects, and digital resume.'
        }
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-borderc bg-aurora-grid">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          {loading ? (
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <Skeleton className="h-7 w-72" />
                <Skeleton className="h-14 w-3/4" />
                <Skeleton className="h-24 w-full" />
                <div className="flex gap-3">
                  <Skeleton className="h-11 w-36" />
                  <Skeleton className="h-11 w-40" />
                </div>
              </div>
              <Skeleton className="h-72 lg:col-span-4" />
            </div>
          ) : error ? (
            <AlertBanner type="error" message={error} onRetry={load} />
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="grid gap-10 lg:grid-cols-12 lg:items-center"
            >
              <div className="lg:col-span-8">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-accent">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{profile?.availability_status}</span>
                </div>

                <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
                  {profile?.full_name || 'Ritesh Kumar'}
                </h1>
                <p className="mt-2 bg-gradient-to-r from-blue-400 via-violet-400 to-cyan-400 bg-clip-text text-xl font-bold text-transparent sm:text-2xl">
                  {profile?.headline}
                </p>

                <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
                  {profile?.short_intro}
                </p>

                <div className="mt-5 space-y-2 text-sm text-ink-muted">
                  <p className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span className="font-medium text-ink">
                      {profile?.current_education_status}
                    </span>
                  </p>
                  <p className="text-xs sm:text-sm">
                    <span className="font-semibold text-ink">Technical Interests:</span>{' '}
                    {profile?.technical_interests}
                  </p>
                </div>

                {/* Required 4 Hero CTAs */}
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    to="/resume"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95 focus-ring transition-opacity"
                  >
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    View Resume
                  </Link>
                  <a
                    href={buildApiUrl('/api/resume/pdf')}
                    download
                    className="inline-flex items-center gap-2 rounded-xl border border-borderc bg-surface-card px-5 py-3 text-sm font-semibold text-ink hover:bg-surface-muted focus-ring transition-colors"
                  >
                    <Download className="h-4 w-4 text-accent" aria-hidden="true" />
                    Download Resume
                  </a>
                  <Link
                    to="/projects"
                    className="inline-flex items-center gap-2 rounded-xl border border-borderc bg-surface-card px-5 py-3 text-sm font-semibold text-ink hover:bg-surface-muted focus-ring transition-colors"
                  >
                    <FolderKanban className="h-4 w-4 text-accent-violet" aria-hidden="true" />
                    Explore Projects
                  </Link>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 rounded-xl border border-borderc bg-surface-card/60 px-5 py-3 text-sm font-medium text-ink-muted hover:text-ink focus-ring transition-colors"
                  >
                    <Mail className="h-4 w-4 text-accent-cyan" aria-hidden="true" />
                    Contact Me
                  </Link>
                </div>

                {/* Social Links */}
                <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
                  {profile?.github_url ? (
                    <a
                      href={profile.github_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-ink"
                    >
                      <Github className="h-4 w-4" />
                      GitHub
                    </a>
                  ) : (
                    <span className="font-mono text-ink-muted/80">
                      GitHub: [Add link in Admin]
                    </span>
                  )}
                  {profile?.linkedin_url ? (
                    <a
                      href={profile.linkedin_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-ink"
                    >
                      <Linkedin className="h-4 w-4" />
                      LinkedIn
                    </a>
                  ) : (
                    <span className="font-mono text-ink-muted/80">
                      LinkedIn: [Add link in Admin]
                    </span>
                  )}
                </div>
              </div>

              {/* Profile Photograph Placeholder + Quick Academic Card */}
              <div className="space-y-4 lg:col-span-4">
                <Card className="overflow-hidden p-5">
                  <div className="flex items-center gap-4">
                    {profile?.avatar_url ? (
                      <img
                        src={resolveAssetUrl(profile.avatar_url)}
                        alt={profile.full_name}
                        width={80}
                        height={80}
                        className="h-20 w-20 rounded-2xl border border-borderc object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl border border-dashed border-blue-500/40 bg-gradient-to-br from-blue-500/10 via-violet-500/10 to-cyan-500/10 text-center">
                        <User className="h-6 w-6 text-accent" aria-hidden="true" />
                        <span className="mt-1 font-mono text-[9px] text-ink-muted">
                          Photo Slot
                        </span>
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
                        Academic Snapshot
                      </p>
                      <p className="mt-0.5 truncate font-bold text-ink">
                        {btech?.institution || 'Dumka Engineering College'}
                      </p>
                      <p className="text-xs text-ink-muted">
                        B.Tech CSE · Class of {btech?.passing_year || '2027'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
                    <div className="rounded-xl bg-surface p-3 border border-borderc/70">
                      <p className="text-[11px] text-ink-muted">Class 10</p>
                      <p className="mt-1 font-mono text-sm font-bold text-ink">
                        {class10?.percentage || '88.20%'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-surface p-3 border border-borderc/70">
                      <p className="text-[11px] text-ink-muted">Class 12</p>
                      <p className="mt-1 font-mono text-sm font-bold text-ink">
                        {class12?.percentage || '74.20%'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-surface p-3 border border-borderc/70">
                      <p className="text-[11px] text-ink-muted">B.Tech CGPA</p>
                      <p className="mt-1 font-mono text-sm font-bold text-accent">
                        {btech?.current_cgpa ? btech.current_cgpa : 'Pending'}
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/academics"
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                  >
                    Open full academic dashboard
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </Card>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* Featured Projects */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-accent">
              Portfolio Showcase
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Featured Projects
            </h2>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
          >
            Filter &amp; view all projects
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {loading
            ? [1, 2].map((i) => <Skeleton key={i} className="h-80 w-full" />)
            : data?.featuredProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
        </div>
      </section>

      {/* Skills Overview (Zero Fake Percentages) */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            Technical Capabilities
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Skills &amp; Learning Roadmap
          </h2>
        </div>
        {loading ? (
          <div className="grid gap-5 md:grid-cols-3">
            <Skeleton className="h-44" />
            <Skeleton className="h-44" />
            <Skeleton className="h-44" />
          </div>
        ) : (
          <SkillGrid skills={data?.skills ?? []} />
        )}
      </section>

      {/* Career Interests & What I Can Offer */}
      {!loading && profile && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <div className="flex items-center gap-2.5 text-accent">
                <Compass className="h-5 w-5" aria-hidden="true" />
                <h2 className="text-lg font-bold text-ink">Career Interests</h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                {profile.career_goal}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {profile.career_roles.map((role) => (
                  <Badge key={role} variant="accent">
                    {role}
                  </Badge>
                ))}
              </div>
            </Card>

            <Card>
              <div className="flex items-center gap-2.5 text-accent-violet">
                <Rocket className="h-5 w-5" aria-hidden="true" />
                <h2 className="text-lg font-bold text-ink">What I Can Offer</h2>
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                Areas I am ready and eager to contribute to on real-world engineering teams:
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {profile.willing_to_work_on.map((item) => (
                  <Badge key={item} variant="cyan">
                    {item}
                  </Badge>
                ))}
              </div>
            </Card>
          </div>
        </section>
      )}

      {/* Experience Teaser */}
      {!loading && (data?.experiences ?? []).length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-accent">
                Internships
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Experience &amp; Training
              </h2>
            </div>
            <Link
              to="/experience"
              className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline"
            >
              View full experience
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {data!.experiences.map((exp) => (
              <ExperienceCard key={exp.id} exp={exp} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
