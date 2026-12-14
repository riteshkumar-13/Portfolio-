import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FolderGit2,
  Layers,
  ListChecks,
  Target,
  Wrench,
} from 'lucide-react';
import { apiRequest, isPlaceholderText, resolveAssetUrl } from '@/lib/apiClient';
import { Project } from '@/types/portfolio';
import { SEOHead } from '@/components/layout/SEOHead';
import { AlertBanner, Badge, Card, Skeleton } from '@/components/ui/Primitives';

const statusLabels: Record<
  Project['status'],
  { label: string; variant: 'success' | 'cyan' | 'violet' }
> = {
  completed: { label: 'Completed', variant: 'success' },
  in_progress: { label: 'In Progress', variant: 'cyan' },
  planned: { label: 'Planned', variant: 'violet' },
};

export default function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<{ project: Project }>(`/api/projects/${slug}`);
      setProject(res.project);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Project not found');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  const statusMeta = project
    ? statusLabels[project.status] ?? statusLabels.completed
    : null;

  return (
    <>
      <SEOHead
        title={project ? `${project.title} — Ritesh Kumar` : 'Project Case Study'}
        description={project?.tagline || 'Detailed technical case study.'}
        type="article"
      />

      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Projects
        </Link>

        {loading ? (
          <div className="mt-6 space-y-4">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : error || !project ? (
          <div className="mt-6">
            <AlertBanner
              type="error"
              message={error || 'Project could not be loaded'}
              onRetry={load}
            />
          </div>
        ) : (
          <article className="mt-6 space-y-6">
            <header>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="accent">{project.category}</Badge>
                {statusMeta && (
                  <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                )}
              </div>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                {project.title}
              </h1>
              <p className="mt-2 text-base leading-relaxed text-ink-muted sm:text-lg">
                {project.tagline}
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                {project.github_url ? (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-borderc bg-surface-card px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-muted"
                  >
                    <FolderGit2 className="h-4 w-4 text-accent" aria-hidden="true" />
                    GitHub Repository
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-xl border border-dashed border-borderc px-4 py-2 font-mono text-xs text-ink-muted">
                    <FolderGit2 className="h-4 w-4" aria-hidden="true" />
                    GitHub Link: Add in Admin
                  </span>
                )}

                {project.live_url ? (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    Live Demo
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-xl border border-dashed border-borderc px-4 py-2 font-mono text-xs text-ink-muted">
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    Live Demo: Not Linked
                  </span>
                )}
              </div>
            </header>

            {/* Screenshots */}
            {project.screenshot_urls.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {project.screenshot_urls.map((url, idx) => (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-2xl border border-borderc bg-surface-muted"
                  >
                    <img
                      src={resolveAssetUrl(url)}
                      alt={`${project.title} screenshot ${idx + 1}`}
                      loading="lazy"
                      className="h-64 w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <Card className="border-dashed text-center py-8">
                <p className="font-mono text-xs text-ink-muted">
                  Screenshots Placeholder — Upload project screenshots or plots via the Admin Dashboard.
                </p>
              </Card>
            )}

            {/* Problem Statement */}
            <Card>
              <div className="flex items-center gap-2 text-accent">
                <Target className="h-5 w-5" aria-hidden="true" />
                <h2 className="font-bold text-ink">Problem Statement</h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                {project.problem_statement || 'Add problem statement in Admin.'}
              </p>
            </Card>

            {/* Objectives & Features */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <div className="flex items-center gap-2 text-accent">
                  <ListChecks className="h-5 w-5" aria-hidden="true" />
                  <h2 className="font-bold text-ink">Objectives</h2>
                </div>
                {project.objectives.length > 0 ? (
                  <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                    {project.objectives.map((o, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-xs text-ink-muted">No objectives listed.</p>
                )}
              </Card>

              <Card>
                <div className="flex items-center gap-2 text-accent-violet">
                  <Layers className="h-5 w-5" aria-hidden="true" />
                  <h2 className="font-bold text-ink">Key Features</h2>
                </div>
                {project.features.length > 0 ? (
                  <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                    {project.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-violet" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-xs text-ink-muted">No features listed.</p>
                )}
              </Card>
            </div>

            {/* Development Process */}
            <Card>
              <div className="flex items-center gap-2 text-accent-cyan">
                <Cpu className="h-5 w-5" aria-hidden="true" />
                <h2 className="font-bold text-ink">Development Process</h2>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
                {project.development_process || 'Add development workflow notes in Admin.'}
              </p>
            </Card>

            {/* Challenges & Solutions */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <div className="flex items-center gap-2 text-amber-500">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                  <h2 className="font-bold text-ink">Challenges</h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  {project.challenges || 'Add challenges in Admin.'}
                </p>
              </Card>

              <Card>
                <div className="flex items-center gap-2 text-accent">
                  <Wrench className="h-5 w-5" aria-hidden="true" />
                  <h2 className="font-bold text-ink">Solutions</h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  {project.solutions || 'Add solutions in Admin.'}
                </p>
              </Card>
            </div>

            {/* Results */}
            <Card className="border-emerald-500/25 bg-emerald-500/5">
              <div className="flex items-center gap-2 text-emerald-500">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <h2 className="font-bold text-ink">Results &amp; Evaluation</h2>
              </div>
              <p
                className={`mt-2 text-sm leading-relaxed ${
                  isPlaceholderText(project.results)
                    ? 'italic text-ink-muted'
                    : 'text-ink'
                }`}
              >
                {project.results || 'Add verified results in Admin.'}
              </p>
            </Card>

            {/* Technologies */}
            <Card>
              <h2 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Technologies
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.tech_stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-xl border border-borderc bg-surface px-3 py-1 font-mono text-xs text-ink"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </Card>
          </article>
        )}
      </div>
    </>
  );
}
