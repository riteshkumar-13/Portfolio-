import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Download,
  FolderKanban,
  GraduationCap,
  Save,
  Upload,
} from 'lucide-react';
import { apiRequest, buildApiUrl } from '@/lib/apiClient';
import { AdminStats, PortfolioDocument, Profile } from '@/types/portfolio';
import { SEOHead } from '@/components/layout/SEOHead';
import {
  AlertBanner,
  Button,
  Card,
  Input,
  Skeleton,
  Textarea,
} from '@/components/ui/Primitives';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const [form, setForm] = useState({
    full_name: '',
    headline: '',
    short_intro: '',
    current_education_status: '',
    technical_interests: '',
    career_goal: '',
    career_roles_text: '',
    willing_to_work_on_text: '',
    about_academic_background: '',
    about_programming_journey: '',
    about_technical_interests: '',
    about_problem_solving: '',
    about_learning_journey: '',
    about_professional_ambitions: '',
    about_philosophy: '',
    location: '',
    email: '',
    phone: '',
    github_url: '',
    linkedin_url: '',
    website_url: '',
    availability_status: '',
    avatar_url: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, profRes] = await Promise.all([
        apiRequest<{ stats: AdminStats }>('/api/admin/stats'),
        apiRequest<{ profile: Profile }>('/api/profile'),
      ]);
      setStats(statsRes.stats);
      const p = profRes.profile;
      setForm({
        full_name: p.full_name || '',
        headline: p.headline || '',
        short_intro: p.short_intro || '',
        current_education_status: p.current_education_status || '',
        technical_interests: p.technical_interests || '',
        career_goal: p.career_goal || '',
        career_roles_text: p.career_roles.join(', '),
        willing_to_work_on_text: p.willing_to_work_on.join(', '),
        about_academic_background: p.about_academic_background || '',
        about_programming_journey: p.about_programming_journey || '',
        about_technical_interests: p.about_technical_interests || '',
        about_problem_solving: p.about_problem_solving || '',
        about_learning_journey: p.about_learning_journey || '',
        about_professional_ambitions: p.about_professional_ambitions || '',
        about_philosophy: p.about_philosophy || '',
        location: p.location || '',
        email: p.email || '',
        phone: p.phone || '',
        github_url: p.github_url || '',
        linkedin_url: p.linkedin_url || '',
        website_url: p.website_url || '',
        availability_status: p.availability_status || '',
        avatar_url: p.avatar_url || '',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load dashboard',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handlePhotoUpload = async (file: File | null) => {
    if (!file) return;
    setUploadingPhoto(true);
    setFeedback(null);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', 'Profile Photograph');
    fd.append('doc_type', 'profile_photo');
    fd.append('is_public', 'true');
    try {
      const res = await apiRequest<{ document: PortfolioDocument }>(
        '/api/admin/documents',
        { method: 'POST', body: fd }
      );
      setForm((f) => ({ ...f, avatar_url: res.document.public_url }));
      setFeedback({
        type: 'success',
        text: 'Profile photo uploaded! Click "Save All Profile Changes" below to publish.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Photo upload failed',
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      full_name: form.full_name,
      headline: form.headline,
      short_intro: form.short_intro,
      current_education_status: form.current_education_status,
      technical_interests: form.technical_interests,
      career_goal: form.career_goal,
      career_roles: form.career_roles_text
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      willing_to_work_on: form.willing_to_work_on_text
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      about_academic_background: form.about_academic_background,
      about_programming_journey: form.about_programming_journey,
      about_technical_interests: form.about_technical_interests,
      about_problem_solving: form.about_problem_solving,
      about_learning_journey: form.about_learning_journey,
      about_professional_ambitions: form.about_professional_ambitions,
      about_philosophy: form.about_philosophy,
      location: form.location,
      email: form.email,
      phone: form.phone,
      github_url: form.github_url,
      linkedin_url: form.linkedin_url,
      website_url: form.website_url,
      availability_status: form.availability_status,
      avatar_url: form.avatar_url,
    };

    try {
      await apiRequest('/api/admin/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setFeedback({
        type: 'success',
        text: 'All personal, About Me, career objectives, social links, and resume details saved.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save profile',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Profile & About CMS — Admin"
        description="Edit personal profile, social links, About Me narrative, and career objectives."
      />
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-ink">
              Profile, About Me &amp; Career CMS
            </h1>
            <p className="text-sm text-ink-muted">
              Update all personal info, About sections, social links, and resume summary.
            </p>
          </div>
          <a
            href={buildApiUrl('/api/resume/pdf?mode=generated')}
            download
            className="inline-flex items-center gap-2 rounded-xl border border-borderc bg-surface-card px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-muted"
          >
            <Download className="h-4 w-4 text-accent" aria-hidden="true" />
            Preview Generated PDF Resume
          </a>
        </div>

        {/* Stats Strip */}
        {loading ? (
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-4 lg:grid-cols-7">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={i} className="h-20" />
            ))}
          </div>
        ) : (
          stats && (
            <div className="grid gap-3 grid-cols-2 sm:grid-cols-4 lg:grid-cols-7">
              {[
                { label: 'Projects', val: stats.projects },
                { label: 'Education', val: stats.education },
                { label: 'Semesters', val: stats.semesters },
                { label: 'Internships', val: stats.experiences },
                { label: 'Certs', val: stats.certifications },
                { label: 'Uploads', val: stats.documents },
                { label: 'Unread', val: stats.unreadMessages },
              ].map((kpi) => (
                <Card key={kpi.label} className="p-3.5">
                  <p className="text-[11px] font-medium text-ink-muted">{kpi.label}</p>
                  <p className="mt-1 font-mono text-xl font-extrabold text-ink">
                    {kpi.val}
                  </p>
                </Card>
              ))}
            </div>
          )
        )}

        {/* Quick Shortcuts for Academics & Projects */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            to="/admin/academics"
            className="flex items-center justify-between rounded-2xl glass-card p-4 transition-colors hover:border-blue-500/40"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-accent">
                <GraduationCap className="h-5 w-5" />
              </span>
              <div>
                <p className="font-bold text-ink">Edit Education, Marks &amp; CGPA</p>
                <p className="text-xs text-ink-muted">
                  Class 10/12, B.Tech, semester SGPA, and subject results
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-accent" />
          </Link>

          <Link
            to="/admin/projects"
            className="flex items-center justify-between rounded-2xl glass-card p-4 transition-colors hover:border-blue-500/40"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-accent-violet">
                <FolderKanban className="h-5 w-5" />
              </span>
              <div>
                <p className="font-bold text-ink">Manage Projects &amp; Screenshots</p>
                <p className="text-xs text-ink-muted">
                  Add case studies, status tags, and upload screenshots
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-accent-violet" />
          </Link>
        </div>

        {/* Full Profile Editor */}
        <Card>
          <form onSubmit={handleSaveProfile} className="space-y-6">
            {feedback && <AlertBanner type={feedback.type} message={feedback.text} />}

            <div className="space-y-4">
              <h2 className="text-base font-bold text-ink border-b border-borderc pb-2">
                1. Personal Information &amp; Hero
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Full Name"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
                />
                <Input
                  label="Professional Headline"
                  required
                  value={form.headline}
                  onChange={(e) => setForm((f) => ({ ...f, headline: e.target.value }))}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Current Education Status"
                  required
                  value={form.current_education_status}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, current_education_status: e.target.value }))
                  }
                />
                <Input
                  label="Availability Badge"
                  required
                  value={form.availability_status}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, availability_status: e.target.value }))
                  }
                />
              </div>

              <Textarea
                label="Short Professional Introduction"
                rows={2}
                required
                value={form.short_intro}
                onChange={(e) => setForm((f) => ({ ...f, short_intro: e.target.value }))}
              />

              <div className="grid gap-4 sm:grid-cols-2 items-end">
                <Input
                  label="Profile Photo URL"
                  placeholder="/uploads/..."
                  value={form.avatar_url}
                  onChange={(e) => setForm((f) => ({ ...f, avatar_url: e.target.value }))}
                />
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-ink">
                    Or Upload Profile Photo
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-borderc bg-surface px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface-muted">
                    <Upload className="h-4 w-4 text-accent" />
                    {uploadingPhoto ? 'Uploading...' : 'Choose Image (PNG/JPG)'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => handlePhotoUpload(e.target.files?.[0] ?? null)}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-base font-bold text-ink border-b border-borderc pb-2">
                2. Contact &amp; Social Links
              </h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  label="Location"
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                />
                <Input
                  label="Public Email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                />
                <Input
                  label="Phone (Optional)"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  label="GitHub URL"
                  placeholder="https://github.com/..."
                  value={form.github_url}
                  onChange={(e) => setForm((f) => ({ ...f, github_url: e.target.value }))}
                />
                <Input
                  label="LinkedIn URL"
                  placeholder="https://linkedin.com/in/..."
                  value={form.linkedin_url}
                  onChange={(e) => setForm((f) => ({ ...f, linkedin_url: e.target.value }))}
                />
                <Input
                  label="Personal Website URL"
                  value={form.website_url}
                  onChange={(e) => setForm((f) => ({ ...f, website_url: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-base font-bold text-ink border-b border-borderc pb-2">
                3. Career Objectives &amp; What I Can Offer
              </h2>
              <Input
                label="Main Technical Interests"
                required
                value={form.technical_interests}
                onChange={(e) =>
                  setForm((f) => ({ ...f, technical_interests: e.target.value }))
                }
              />
              <Textarea
                label="Career Goal"
                rows={2}
                required
                value={form.career_goal}
                onChange={(e) => setForm((f) => ({ ...f, career_goal: e.target.value }))}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Target Roles (comma-separated)"
                  value={form.career_roles_text}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, career_roles_text: e.target.value }))
                  }
                />
                <Input
                  label="Willing to Work On (comma-separated)"
                  value={form.willing_to_work_on_text}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, willing_to_work_on_text: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-base font-bold text-ink border-b border-borderc pb-2">
                4. About Me Narrative (All 7 Editable Sections)
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Textarea
                  label="Academic Background"
                  rows={3}
                  value={form.about_academic_background}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, about_academic_background: e.target.value }))
                  }
                />
                <Textarea
                  label="Programming Journey"
                  rows={3}
                  value={form.about_programming_journey}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, about_programming_journey: e.target.value }))
                  }
                />
                <Textarea
                  label="Technical Interests"
                  rows={3}
                  value={form.about_technical_interests}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, about_technical_interests: e.target.value }))
                  }
                />
                <Textarea
                  label="Problem-Solving Approach"
                  rows={3}
                  value={form.about_problem_solving}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, about_problem_solving: e.target.value }))
                  }
                />
                <Textarea
                  label="Learning Journey"
                  rows={3}
                  value={form.about_learning_journey}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, about_learning_journey: e.target.value }))
                  }
                />
                <Textarea
                  label="Professional Ambitions"
                  rows={3}
                  value={form.about_professional_ambitions}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      about_professional_ambitions: e.target.value,
                    }))
                  }
                />
              </div>
              <Textarea
                label="Personal Professional Philosophy"
                rows={2}
                value={form.about_philosophy}
                onChange={(e) =>
                  setForm((f) => ({ ...f, about_philosophy: e.target.value }))
                }
              />
            </div>

            <Button type="submit" loading={saving} size="lg">
              <Save className="h-4 w-4" aria-hidden="true" />
              Save All Profile Changes
            </Button>
          </form>
        </Card>
      </div>
    </>
  );
}
