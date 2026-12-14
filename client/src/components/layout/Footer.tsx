import { Link } from 'react-router-dom';
import { Download, Github, Linkedin, Mail } from 'lucide-react';
import { Profile } from '@/types/portfolio';
import { buildApiUrl, isPlaceholderText } from '@/lib/apiClient';

export function Footer({ profile }: { profile: Profile | null }) {
  const year = new Date().getFullYear();
  const hasEmail = profile?.email && !isPlaceholderText(profile.email);

  return (
    <footer className="border-t border-borderc bg-surface-card/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-bold text-ink">
            {profile?.full_name || 'Ritesh Kumar'}
          </p>
          <p className="mt-0.5 text-xs text-ink-muted">
            B.Tech CSE · Dumka Engineering College (Class of 2027)
          </p>
          <p className="mt-1 text-xs text-ink-muted/80">
            © {year} All content editable via Admin Dashboard.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-ink-muted">
          <Link to="/about" className="hover:text-ink transition-colors">
            About
          </Link>
          <Link to="/academics" className="hover:text-ink transition-colors">
            Academics
          </Link>
          <Link to="/projects" className="hover:text-ink transition-colors">
            Projects
          </Link>
          <Link to="/certifications" className="hover:text-ink transition-colors">
            Certifications
          </Link>
          <Link to="/resume" className="hover:text-ink transition-colors">
            Resume
          </Link>
          <a
            href={buildApiUrl('/api/resume/pdf')}
            download
            className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            PDF Resume
          </a>
        </div>

        <div className="flex items-center gap-2.5">
          {profile?.github_url ? (
            <a
              href={profile.github_url}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-borderc text-ink-muted hover:text-ink transition-colors"
            >
              <Github className="h-4 w-4" />
            </a>
          ) : (
            <Link
              to="/admin"
              title="Add GitHub URL in Admin"
              className="rounded-xl border border-dashed border-borderc px-2.5 py-1.5 text-[11px] text-ink-muted hover:text-ink"
            >
              + GitHub
            </Link>
          )}
          {profile?.linkedin_url ? (
            <a
              href={profile.linkedin_url}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-borderc text-ink-muted hover:text-ink transition-colors"
            >
              <Linkedin className="h-4 w-4" />
            </a>
          ) : (
            <Link
              to="/admin"
              title="Add LinkedIn URL in Admin"
              className="rounded-xl border border-dashed border-borderc px-2.5 py-1.5 text-[11px] text-ink-muted hover:text-ink"
            >
              + LinkedIn
            </Link>
          )}
          {hasEmail && (
            <a
              href={`mailto:${profile!.email}`}
              aria-label="Email"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-borderc text-ink-muted hover:text-ink transition-colors"
            >
              <Mail className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
