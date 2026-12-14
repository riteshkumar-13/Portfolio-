import React, { useEffect, useState } from 'react';
import { z } from 'zod';
import { Download, Github, Linkedin, Mail, MapPin, Send } from 'lucide-react';
import { apiRequest, ApiError, buildApiUrl, isPlaceholderText } from '@/lib/apiClient';
import { Profile } from '@/types/portfolio';
import { SEOHead } from '@/components/layout/SEOHead';
import {
  AlertBanner,
  Button,
  Card,
  Input,
  Select,
  Textarea,
} from '@/components/ui/Primitives';

const contactSchema = z.object({
  sender_name: z.string().min(2, 'Please enter your name (at least 2 characters)'),
  sender_email: z.string().email('Please provide a valid email address'),
  company: z.string().optional(),
  inquiry_type: z.enum(['Job Opportunity', 'Collaboration', 'General Enquiry']),
  subject: z.string().min(3, 'Please provide a brief subject'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

export default function ContactPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [form, setForm] = useState({
    sender_name: '',
    sender_email: '',
    company: '',
    inquiry_type: 'Job Opportunity' as
      | 'Job Opportunity'
      | 'Collaboration'
      | 'General Enquiry',
    subject: '',
    message: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    apiRequest<{ profile: Profile }>('/api/profile')
      .then((res) => setProfile(res.profile))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setFieldErrors({});

    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || '');
        if (key && !errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setStatusMessage({ type: 'success', text: res.message });
      setForm({
        sender_name: '',
        sender_email: '',
        company: '',
        inquiry_type: 'Job Opportunity',
        subject: '',
        message: '',
      });
    } catch (err) {
      if (err instanceof ApiError && err.details) {
        const errs: Record<string, string> = {};
        for (const d of err.details) errs[d.field] = d.message;
        setFieldErrors(errs);
      }
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to send message',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Contact — Ritesh Kumar"
        description="Contact Ritesh Kumar for AI/ML, Data Science, Software Engineering internships, roles, or technical collaborations."
      />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <header className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-wider text-accent">
            Get in Touch
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Job Opportunities &amp; Collaborations
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            Send a job opportunity enquiry, project collaboration proposal, or message
            directly below.
          </p>
        </header>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Card>
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {statusMessage && (
                  <AlertBanner
                    type={statusMessage.type}
                    message={statusMessage.text}
                  />
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Your Name"
                    name="sender_name"
                    required
                    placeholder="Recruiter or Collaborator Name"
                    value={form.sender_name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, sender_name: e.target.value }))
                    }
                    error={fieldErrors.sender_name}
                  />
                  <Input
                    label="Email Address"
                    name="sender_email"
                    type="email"
                    required
                    placeholder="name@company.com"
                    value={form.sender_email}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, sender_email: e.target.value }))
                    }
                    error={fieldErrors.sender_email}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Select
                    label="Enquiry Type"
                    name="inquiry_type"
                    value={form.inquiry_type}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        inquiry_type: e.target.value as
                          | 'Job Opportunity'
                          | 'Collaboration'
                          | 'General Enquiry',
                      }))
                    }
                  >
                    <option value="Job Opportunity">Job / Internship Opportunity</option>
                    <option value="Collaboration">Project Collaboration</option>
                    <option value="General Enquiry">General Enquiry</option>
                  </Select>
                  <Input
                    label="Organization / Company (Optional)"
                    name="company"
                    placeholder="Company or Team"
                    value={form.company}
                    onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                  />
                </div>

                <Input
                  label="Subject"
                  name="subject"
                  required
                  placeholder="AI/ML Intern Opportunity"
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                  error={fieldErrors.subject}
                />

                <Textarea
                  label="Message"
                  name="message"
                  rows={5}
                  required
                  placeholder="Share details about the role, project, or collaboration..."
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  error={fieldErrors.message}
                />

                <Button type="submit" loading={submitting} size="lg">
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send Enquiry
                </Button>
              </form>
            </Card>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <Card>
              <h2 className="text-base font-bold text-ink">Direct Links</h2>
              <div className="mt-4 space-y-3 text-sm text-ink-muted">
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  {profile?.email && !isPlaceholderText(profile.email) ? (
                    <a
                      href={`mailto:${profile.email}`}
                      className="text-ink hover:text-accent"
                    >
                      {profile.email}
                    </a>
                  ) : (
                    <span className="font-mono text-xs italic">
                      {profile?.email || '[Add Professional Email in Admin]'}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <span>{profile?.location || '[Add Location in Admin]'}</span>
                </div>

                <div className="flex items-center gap-2.5">
                  <Github className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  {profile?.github_url ? (
                    <a
                      href={profile.github_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-ink hover:text-accent"
                    >
                      {profile.github_url.replace(/^https?:\/\//, '')}
                    </a>
                  ) : (
                    <span className="font-mono text-xs italic">
                      [Add GitHub link in Admin]
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <Linkedin className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  {profile?.linkedin_url ? (
                    <a
                      href={profile.linkedin_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-ink hover:text-accent"
                    >
                      {profile.linkedin_url.replace(/^https?:\/\//, '')}
                    </a>
                  ) : (
                    <span className="font-mono text-xs italic">
                      [Add LinkedIn link in Admin]
                    </span>
                  )}
                </div>
              </div>
            </Card>

            <Card className="border-blue-500/25 bg-blue-500/5">
              <h2 className="text-base font-bold text-ink">Download ATS Resume PDF</h2>
              <p className="mt-2 text-sm text-ink-muted">
                Compiled dynamically from database profile, academic records, skills,
                internships, and projects.
              </p>
              <a
                href={buildApiUrl('/api/resume/pdf')}
                download
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:opacity-95"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Resume PDF
              </a>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
