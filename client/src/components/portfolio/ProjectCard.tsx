import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink, FolderGit2, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { Project } from '@/types/portfolio';
import { Badge } from '@/components/ui/Primitives';
import { isPlaceholderText, resolveAssetUrl } from '@/lib/apiClient';

const statusMeta: Record<
  Project['status'],
  { label: string; variant: 'success' | 'cyan' | 'violet' }
> = {
  completed: { label: 'Completed', variant: 'success' },
  in_progress: { label: 'In Progress', variant: 'cyan' },
  planned: { label: 'Planned', variant: 'violet' },
};

export function ProjectCard({ project }: { project: Project }) {
  const meta = statusMeta[project.status] ?? statusMeta.completed;
  const coverUrl = project.screenshot_urls[0];

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.25 }}
      className="group flex flex-col justify-between rounded-2xl glass-card p-6 shadow-soft transition-all hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-glow"
    >
      <div>
        {coverUrl ? (
          <div className="mb-4 aspect-video overflow-hidden rounded-xl border border-borderc bg-surface-muted">
            <img
              src={resolveAssetUrl(coverUrl)}
              alt={project.title}
              loading="lazy"
              width={640}
              height={360}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>
        ) : (
          <div className="mb-4 flex aspect-video items-center justify-center rounded-xl border border-dashed border-borderc bg-gradient-to-br from-blue-500/5 via-violet-500/5 to-cyan-500/5 px-4 text-center">
            <span className="font-mono text-xs text-ink-muted">
              Screenshot Placeholder — Upload in Admin
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="accent">{project.category}</Badge>
          <div className="flex items-center gap-1.5">
            {project.featured && (
              <Badge variant="warning">
                <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                Featured
              </Badge>
            )}
            <Badge variant={meta.variant}>{meta.label}</Badge>
          </div>
        </div>

        <h3 className="mt-4 text-lg font-bold tracking-tight text-ink group-hover:text-accent transition-colors">
          <Link to={`/projects/${project.slug}`} className="focus-ring rounded">
            {project.title}
          </Link>
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-ink-muted">{project.tagline}</p>

        {project.results && !isPlaceholderText(project.results) && (
          <p className="mt-3 rounded-xl border border-borderc/80 bg-surface/60 px-3 py-2 text-xs text-ink-muted">
            <span className="font-semibold text-ink">Results:</span> {project.results}
          </p>
        )}
      </div>

      <div className="mt-5 border-t border-borderc/70 pt-4">
        <div className="flex flex-wrap gap-1.5">
          {project.tech_stack.slice(0, 6).map((tech) => (
            <span
              key={tech}
              className="rounded-md bg-surface-muted px-2 py-0.5 font-mono text-[11px] font-medium text-ink-muted"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline focus-ring rounded"
          >
            View Case Study
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <div className="flex items-center gap-2">
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noreferrer"
                aria-label={`${project.title} GitHub`}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors"
              >
                <FolderGit2 className="h-4 w-4" />
              </a>
            )}
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noreferrer"
                aria-label={`${project.title} live demo`}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
