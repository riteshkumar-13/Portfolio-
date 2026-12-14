import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Code2,
  Compass,
  Cpu,
  GraduationCap,
  Lightbulb,
  Rocket,
  Sparkles,
} from 'lucide-react';
import { apiRequest } from '@/lib/apiClient';
import { Profile, Skill } from '@/types/portfolio';
import { SEOHead } from '@/components/layout/SEOHead';
import { AlertBanner, Badge, Card, Skeleton } from '@/components/ui/Primitives';
import { SkillGrid } from '@/components/portfolio/SkillGrid';

export default function AboutPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [pRes, sRes] = await Promise.all([
        apiRequest<{ profile: Profile }>('/api/profile'),
        apiRequest<{ skills: Skill[] }>('/api/skills'),
      ]);
      setProfile(pRes.profile);
      setSkills(sRes.skills);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load About profile');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const sections = profile
    ? [
        {
          title: 'Academic Background',
          icon: GraduationCap,
          text: profile.about_academic_background,
        },
        {
          title: 'Programming Journey',
          icon: Code2,
          text: profile.about_programming_journey,
        },
        {
          title: 'Technical Interests',
          icon: Cpu,
          text: profile.about_technical_interests,
        },
        {
          title: 'Problem-Solving Approach',
          icon: Lightbulb,
          text: profile.about_problem_solving,
        },
        {
          title: 'Learning Journey',
          icon: BookOpen,
          text: profile.about_learning_journey,
        },
        {
          title: 'Professional Ambitions',
          icon: Compass,
          text: profile.about_professional_ambitions,
        },
        {
          title: 'Personal Professional Philosophy',
          icon: Sparkles,
          text: profile.about_philosophy,
        },
      ]
    : [];

  return (
    <>
      <SEOHead
        title="About Me — Ritesh Kumar"
        description="Academic background, programming journey, technical interests, problem-solving mindset, and career ambitions of Ritesh Kumar."
      />

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6">
        <header className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            About Ritesh Kumar
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Engineering Identity, Mindset &amp; Ambitions
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            Every section below is dynamically persisted and editable from the Admin
            Dashboard.
          </p>
        </header>

        {error && <AlertBanner type="error" message={error} onRetry={load} />}

        {loading ? (
          <div className="grid gap-5 md:grid-cols-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-36" />
            ))}
          </div>
        ) : (
          <>
            <section className="grid gap-5 md:grid-cols-2">
              {sections.map((sec) => {
                const Icon = sec.icon;
                return (
                  <Card key={sec.title} className="p-6">
                    <div className="flex items-center gap-2.5 text-accent">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                      <h2 className="text-base font-bold text-ink">{sec.title}</h2>
                    </div>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
                      {sec.text || 'Add details from the Admin Dashboard.'}
                    </p>
                  </Card>
                );
              })}
            </section>

            {profile && (
              <section className="grid gap-6 md:grid-cols-2">
                <Card>
                  <div className="flex items-center gap-2 text-accent">
                    <Compass className="h-5 w-5" aria-hidden="true" />
                    <h2 className="text-lg font-bold text-ink">Target Career Roles</h2>
                  </div>
                  <p className="mt-2 text-sm text-ink-muted">{profile.career_goal}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {profile.career_roles.map((r) => (
                      <Badge key={r} variant="accent">
                        {r}
                      </Badge>
                    ))}
                  </div>
                </Card>

                <Card>
                  <div className="flex items-center gap-2 text-accent-violet">
                    <Rocket className="h-5 w-5" aria-hidden="true" />
                    <h2 className="text-lg font-bold text-ink">What I Can Offer</h2>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {profile.willing_to_work_on.map((w) => (
                      <Badge key={w} variant="cyan">
                        {w}
                      </Badge>
                    ))}
                  </div>
                </Card>
              </section>
            )}

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-ink">Technical Skills Breakdown</h2>
              <SkillGrid skills={skills} />
            </section>
          </>
        )}
      </div>
    </>
  );
}
