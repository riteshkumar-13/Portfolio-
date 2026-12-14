import { useCallback, useEffect, useState } from 'react';
import { Award, ExternalLink, FileCheck } from 'lucide-react';
import { apiRequest, isPlaceholderText, resolveAssetUrl } from '@/lib/apiClient';
import { Certification } from '@/types/portfolio';
import { SEOHead } from '@/components/layout/SEOHead';
import {
  AlertBanner,
  Badge,
  Card,
  EmptyState,
  Skeleton,
} from '@/components/ui/Primitives';

export default function CertificationsPage() {
  const [certs, setCerts] = useState<Certification[]>([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<{ certifications: Certification[] }>(
        '/api/certifications'
      );
      setCerts(res.certifications);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load certifications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const categories = ['All', 'Course', 'Internship', 'Hackathon', 'Workshop', 'Achievement'];
  const visible =
    category === 'All'
      ? certs
      : certs.filter((c) => c.category.toLowerCase() === category.toLowerCase());

  return (
    <>
      <SEOHead
        title="Certifications & Achievements — Ritesh Kumar"
        description="Certificate gallery including CodeWithHarry Data Science course, Lawazia Tech Web Development internship, Ardent AI/ML internship, hackathons, and workshops."
      />

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6">
        <header className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            Verified Credentials
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Certifications &amp; Achievements Gallery
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            Courses, internship certificates, hackathons, technical workshops, and
            honors. Upload certificate PDFs/images and verification links from the Admin
            Dashboard.
          </p>
        </header>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                category === cat
                  ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                  : 'bg-surface-muted text-ink-muted hover:text-ink'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {error && <AlertBanner type="error" message={error} onRetry={load} />}

        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-52" />
            <Skeleton className="h-52" />
            <Skeleton className="h-52" />
          </div>
        ) : visible.length === 0 ? (
          <EmptyState
            title="No entries in this category"
            description="Add certifications, hackathons, or workshop records in the Admin Dashboard."
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((cert) => (
              <Card key={cert.id} className="flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="accent">{cert.category}</Badge>
                    <span
                      className={`font-mono text-xs ${
                        isPlaceholderText(cert.issue_date)
                          ? 'italic text-amber-500'
                          : 'text-ink-muted'
                      }`}
                    >
                      {cert.issue_date || '[Add Date]'}
                    </span>
                  </div>

                  <div className="mt-3 flex items-start gap-2.5">
                    <Award className="mt-0.5 h-5 w-5 shrink-0 text-accent-violet" />
                    <div>
                      <h2 className="font-bold text-ink">{cert.title}</h2>
                      <p className="text-xs font-semibold text-accent">{cert.issuer}</p>
                    </div>
                  </div>

                  {cert.description && (
                    <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                      {cert.description}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-borderc/60 pt-3">
                  {cert.document_url ? (
                    <a
                      href={resolveAssetUrl(cert.document_url)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                    >
                      <FileCheck className="h-3.5 w-3.5" />
                      View Certificate
                    </a>
                  ) : (
                    <span className="font-mono text-[11px] text-ink-muted">
                      File: Upload in Admin
                    </span>
                  )}

                  {cert.verification_url && (
                    <a
                      href={cert.verification_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-accent-cyan hover:underline"
                    >
                      Verify
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
