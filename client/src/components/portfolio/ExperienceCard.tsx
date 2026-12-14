import { Award, Briefcase, MapPin } from 'lucide-react';
import { Experience } from '@/types/portfolio';
import { Badge, Card } from '@/components/ui/Primitives';
import { isPlaceholderText, resolveAssetUrl } from '@/lib/apiClient';

export function ExperienceCard({ exp }: { exp: Experience }) {
  return (
    <Card className="p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-accent">
              <Briefcase className="h-4 w-4" aria-hidden="true" />
            </span>
            <h3 className="text-lg font-bold text-ink">{exp.role}</h3>
            <Badge variant="violet">{exp.employment_type}</Badge>
          </div>
          <p className="mt-1 text-sm font-semibold text-accent">{exp.company}</p>
        </div>

        <div className="flex flex-col items-start text-xs text-ink-muted sm:items-end">
          <span
            className={
              isPlaceholderText(exp.duration)
                ? 'font-mono italic text-amber-500'
                : 'font-mono text-ink'
            }
          >
            {exp.duration || '[Duration editable in Admin]'}
          </span>
          {exp.location && (
            <span className="mt-1 inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {exp.location}
            </span>
          )}
        </div>
      </div>

      {exp.work_description && (
        <p className="mt-4 text-sm leading-relaxed text-ink-muted">
          {exp.work_description}
        </p>
      )}

      {exp.responsibilities.length > 0 && (
        <ul className="mt-4 space-y-2 text-sm text-ink">
          {exp.responsibilities.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-cyan" />
              <span
                className={
                  isPlaceholderText(item) ? 'italic text-ink-muted' : 'leading-relaxed'
                }
              >
                {item}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-borderc/60 pt-4">
        <div className="flex flex-wrap gap-1.5">
          {exp.tech_stack.map((tech) => (
            <span
              key={tech}
              className="rounded-md bg-surface-muted px-2.5 py-0.5 font-mono text-xs text-ink-muted"
            >
              {tech}
            </span>
          ))}
        </div>

        {exp.certificate_url ? (
          <a
            href={resolveAssetUrl(exp.certificate_url)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
          >
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            View Internship Certificate
          </a>
        ) : (
          <span className="font-mono text-[11px] text-ink-muted">
            Certificate: Upload in Admin
          </span>
        )}
      </div>
    </Card>
  );
}
