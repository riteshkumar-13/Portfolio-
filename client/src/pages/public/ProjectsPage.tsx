import { useCallback, useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { apiRequest } from '@/lib/apiClient';
import { Project } from '@/types/portfolio';
import { SEOHead } from '@/components/layout/SEOHead';
import {
  AlertBanner,
  Button,
  EmptyState,
  Skeleton,
} from '@/components/ui/Primitives';
import { ProjectCard } from '@/components/portfolio/ProjectCard';

const CATEGORIES = [
  'All',
  'Artificial Intelligence',
  'Machine Learning',
  'Data Science',
  'Web Development',
  'Other',
];

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'All') params.set('category', category);
      if (status !== 'all') params.set('status', status);

      const res = await apiRequest<{ projects: Project[] }>(
        `/api/projects${params.toString() ? `?${params.toString()}` : ''}`
      );
      setProjects(res.projects);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load projects');
    } finally {
      setLoading(false);
    }
  }, [search, category, status]);

  useEffect(() => {
    const timer = setTimeout(fetchProjects, 160);
    return () => clearTimeout(timer);
  }, [fetchProjects]);

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setStatus('all');
  };

  return (
    <>
      <SEOHead
        title="Projects Portfolio — Ritesh Kumar"
        description="Explore Ritesh Kumar's AI, Machine Learning, Data Science, and Web Development projects including Credit Card Fraud Detection and Blockchain Transaction Analysis."
      />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <header className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            Project Showcase
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Technical Projects &amp; Case Studies
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            Filter by domain or project status. Planned and in-progress projects are
            explicitly distinguished from completed work.
          </p>
        </header>

        <div className="mt-8 space-y-4 rounded-2xl glass-card p-4 sm:p-5">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-7">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects by title, method, or library..."
                aria-label="Search projects"
                className="w-full rounded-xl border border-borderc bg-surface py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted/60 focus-ring"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                aria-label="Filter by project status"
                className="w-full rounded-xl border border-borderc bg-surface px-3.5 py-2.5 text-sm text-ink focus-ring"
              >
                <option value="all">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="in_progress">In Progress</option>
                <option value="planned">Planned</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <Button
                variant="outline"
                className="h-full w-full"
                onClick={resetFilters}
                disabled={!search && category === 'All' && status === 'all'}
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Reset
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus-ring ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                      : 'bg-surface-muted text-ink-muted hover:text-ink'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8">
          {error ? (
            <AlertBanner type="error" message={error} onRetry={fetchProjects} />
          ) : loading ? (
            <div className="grid gap-6 md:grid-cols-2">
              <Skeleton className="h-80" />
              <Skeleton className="h-80" />
            </div>
          ) : projects.length === 0 ? (
            <EmptyState
              title="No matching projects"
              description="Try clearing filters or adding a new project from the Admin Dashboard."
              action={
                <Button variant="secondary" onClick={resetFilters}>
                  Reset Filters
                </Button>
              }
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {projects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
