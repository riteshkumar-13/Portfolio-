import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '@/lib/apiClient';
import { Experience } from '@/types/portfolio';
import { SEOHead } from '@/components/layout/SEOHead';
import { AlertBanner, EmptyState, Skeleton } from '@/components/ui/Primitives';
import { ExperienceCard } from '@/components/portfolio/ExperienceCard';

export default function ExperiencePage() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<{ experiences: Experience[] }>('/api/experiences');
      setExperiences(res.experiences);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load experience');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <SEOHead
        title="Experience & Internships — Ritesh Kumar"
        description="Internship experience at Lawazia Tech (Web Development Intern) and Ardent (AI/ML Intern), responsibilities, and uploaded certificates."
      />

      <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
        <header className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            Practical Training
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Experience &amp; Internships
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            Hands-on internship experience in Web Development and AI/ML. Unknown dates,
            responsibilities, and internship certificates can be updated in the Admin
            Dashboard.
          </p>
        </header>

        {error && <AlertBanner type="error" message={error} onRetry={load} />}

        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        ) : experiences.length === 0 ? (
          <EmptyState
            title="No experience entries yet"
            description="Add internships or work experience via the Admin Dashboard."
          />
        ) : (
          <div className="space-y-5">
            {experiences.map((exp) => (
              <ExperienceCard key={exp.id} exp={exp} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
