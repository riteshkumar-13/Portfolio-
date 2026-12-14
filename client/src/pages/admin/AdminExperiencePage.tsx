import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, Trash2, Upload } from 'lucide-react';
import { apiRequest } from '@/lib/apiClient';
import {
  Certification,
  Experience,
  PortfolioDocument,
  Skill,
} from '@/types/portfolio';
import { SEOHead } from '@/components/layout/SEOHead';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  Input,
  Select,
  Skeleton,
  Textarea,
} from '@/components/ui/Primitives';

export default function AdminExperiencePage() {
  const [tab, setTab] = useState<'experiences' | 'skills' | 'certifications'>(
    'experiences'
  );
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Experience state
  const [showExpForm, setShowExpForm] = useState(false);
  const [expForm, setExpForm] = useState({
    id: undefined as number | undefined,
    company: '',
    role: '',
    employment_type: 'Internship',
    location: '',
    duration: '',
    work_description: '',
    responsibilities_text: '',
    tech_stack_text: '',
    certificate_url: '',
  });

  // Skill state (NO fake percentages)
  const [showSkillForm, setShowSkillForm] = useState(false);
  const [skillForm, setSkillForm] = useState({
    id: undefined as number | undefined,
    name: '',
    category: 'Programming',
    status: 'established' as 'established' | 'learning',
    notes: '',
  });

  // Certification state
  const [showCertForm, setShowCertForm] = useState(false);
  const [certForm, setCertForm] = useState({
    id: undefined as number | undefined,
    title: '',
    category: 'Course',
    issuer: '',
    issue_date: '',
    document_url: '',
    verification_url: '',
    description: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [eRes, sRes, cRes] = await Promise.all([
        apiRequest<{ experiences: Experience[] }>('/api/experiences'),
        apiRequest<{ skills: Skill[] }>('/api/skills'),
        apiRequest<{ certifications: Certification[] }>('/api/certifications'),
      ]);
      setExperiences(eRes.experiences);
      setSkills(sRes.skills);
      setCertifications(cRes.certifications);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load data',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const uploadCertificate = async (
    file: File | null,
    title: string,
    onDone: (url: string) => void
  ) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', title);
    fd.append('doc_type', 'certificate');
    fd.append('is_public', 'true');
    try {
      const res = await apiRequest<{ document: PortfolioDocument }>(
        '/api/admin/documents',
        { method: 'POST', body: fd }
      );
      onDone(res.document.public_url);
      setFeedback({ type: 'success', text: 'Certificate uploaded and linked.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Certificate upload failed',
      });
    }
  };

  const saveExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const payload = {
      company: expForm.company,
      role: expForm.role,
      employment_type: expForm.employment_type,
      location: expForm.location,
      duration: expForm.duration,
      work_description: expForm.work_description,
      responsibilities: expForm.responsibilities_text
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      tech_stack: expForm.tech_stack_text
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      certificate_url: expForm.certificate_url,
    };
    try {
      if (expForm.id) {
        await apiRequest(`/api/admin/experiences/${expForm.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/api/admin/experiences', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setShowExpForm(false);
      setFeedback({ type: 'success', text: 'Experience saved.' });
      await load();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save experience',
      });
    }
  };

  const deleteExperience = async (id: number) => {
    if (!window.confirm('Delete this experience entry?')) return;
    await apiRequest(`/api/admin/experiences/${id}`, { method: 'DELETE' });
    await load();
  };

  const saveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      if (skillForm.id) {
        await apiRequest(`/api/admin/skills/${skillForm.id}`, {
          method: 'PUT',
          body: JSON.stringify(skillForm),
        });
      } else {
        await apiRequest('/api/admin/skills', {
          method: 'POST',
          body: JSON.stringify(skillForm),
        });
      }
      setShowSkillForm(false);
      setFeedback({ type: 'success', text: 'Skill saved.' });
      await load();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save skill',
      });
    }
  };

  const deleteSkill = async (id: number) => {
    if (!window.confirm('Delete this skill?')) return;
    await apiRequest(`/api/admin/skills/${id}`, { method: 'DELETE' });
    await load();
  };

  const saveCertification = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      if (certForm.id) {
        await apiRequest(`/api/admin/certifications/${certForm.id}`, {
          method: 'PUT',
          body: JSON.stringify(certForm),
        });
      } else {
        await apiRequest('/api/admin/certifications', {
          method: 'POST',
          body: JSON.stringify(certForm),
        });
      }
      setShowCertForm(false);
      setFeedback({ type: 'success', text: 'Certification saved.' });
      await load();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save certification',
      });
    }
  };

  const deleteCertification = async (id: number) => {
    if (!window.confirm('Delete this certification?')) return;
    await apiRequest(`/api/admin/certifications/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <>
      <SEOHead
        title="Experience, Skills & Certifications CMS — Admin"
        description="Manage internships, categorized skills, and certificates."
      />
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">
            Internships, Skills &amp; Certifications CMS
          </h1>
          <p className="text-sm text-ink-muted">
            Manage internships, established vs learning skills, and certificates.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'experiences', label: 'Internships & Experience' },
              { id: 'skills', label: 'Technical Skills' },
              { id: 'certifications', label: 'Certifications & Achievements' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                tab === t.id
                  ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                  : 'border border-borderc bg-surface-card text-ink-muted hover:text-ink'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {feedback && <AlertBanner type={feedback.type} message={feedback.text} />}

        {loading ? (
          <Skeleton className="h-56 w-full" />
        ) : tab === 'experiences' ? (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button
                size="sm"
                onClick={() => {
                  setExpForm({
                    id: undefined,
                    company: '',
                    role: '',
                    employment_type: 'Internship',
                    location: '',
                    duration: '',
                    work_description: '',
                    responsibilities_text: '',
                    tech_stack_text: '',
                    certificate_url: '',
                  });
                  setShowExpForm(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Add Internship / Experience
              </Button>
            </div>

            {showExpForm && (
              <Card>
                <form onSubmit={saveExperience} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Company / Organization"
                      required
                      value={expForm.company}
                      onChange={(e) =>
                        setExpForm((f) => ({ ...f, company: e.target.value }))
                      }
                    />
                    <Input
                      label="Role"
                      required
                      value={expForm.role}
                      onChange={(e) => setExpForm((f) => ({ ...f, role: e.target.value }))}
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Input
                      label="Employment Type"
                      required
                      value={expForm.employment_type}
                      onChange={(e) =>
                        setExpForm((f) => ({ ...f, employment_type: e.target.value }))
                      }
                    />
                    <Input
                      label="Location"
                      value={expForm.location}
                      onChange={(e) =>
                        setExpForm((f) => ({ ...f, location: e.target.value }))
                      }
                    />
                    <Input
                      label="Duration"
                      placeholder="e.g. June 2026 – August 2026"
                      value={expForm.duration}
                      onChange={(e) =>
                        setExpForm((f) => ({ ...f, duration: e.target.value }))
                      }
                    />
                  </div>
                  <Textarea
                    label="Work Description"
                    rows={2}
                    value={expForm.work_description}
                    onChange={(e) =>
                      setExpForm((f) => ({ ...f, work_description: e.target.value }))
                    }
                  />
                  <Textarea
                    label="Responsibilities (one per line)"
                    rows={3}
                    value={expForm.responsibilities_text}
                    onChange={(e) =>
                      setExpForm((f) => ({ ...f, responsibilities_text: e.target.value }))
                    }
                  />
                  <Input
                    label="Technologies Used (comma-separated)"
                    value={expForm.tech_stack_text}
                    onChange={(e) =>
                      setExpForm((f) => ({ ...f, tech_stack_text: e.target.value }))
                    }
                  />
                  <div className="grid gap-4 sm:grid-cols-2 items-end">
                    <Input
                      label="Certificate URL"
                      value={expForm.certificate_url}
                      onChange={(e) =>
                        setExpForm((f) => ({ ...f, certificate_url: e.target.value }))
                      }
                    />
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-borderc bg-surface px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface-muted w-fit">
                      <Upload className="h-4 w-4 text-accent" />
                      Upload Internship Certificate
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.webp"
                        className="hidden"
                        onChange={(e) =>
                          uploadCertificate(
                            e.target.files?.[0] ?? null,
                            `${expForm.company || 'Internship'} Certificate`,
                            (url) => setExpForm((f) => ({ ...f, certificate_url: url }))
                          )
                        }
                      />
                    </label>
                  </div>
                  <div className="flex gap-3">
                    <Button type="submit">Save Experience</Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowExpForm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            {experiences.map((ex) => (
              <Card
                key={ex.id}
                className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="font-bold text-ink">
                    {ex.role} — {ex.company}
                  </h3>
                  <p className="text-xs text-ink-muted">{ex.duration}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setExpForm({
                        id: ex.id,
                        company: ex.company,
                        role: ex.role,
                        employment_type: ex.employment_type,
                        location: ex.location,
                        duration: ex.duration,
                        work_description: ex.work_description,
                        responsibilities_text: ex.responsibilities.join('\n'),
                        tech_stack_text: ex.tech_stack.join(', '),
                        certificate_url: ex.certificate_url,
                      });
                      setShowExpForm(true);
                    }}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => deleteExperience(ex.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : tab === 'skills' ? (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button
                size="sm"
                onClick={() => {
                  setSkillForm({
                    id: undefined,
                    name: '',
                    category: 'Programming',
                    status: 'established',
                    notes: '',
                  });
                  setShowSkillForm(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Add Skill
              </Button>
            </div>

            {showSkillForm && (
              <Card>
                <form onSubmit={saveSkill} className="grid gap-4 sm:grid-cols-4 items-end">
                  <Input
                    label="Skill Name"
                    required
                    value={skillForm.name}
                    onChange={(e) =>
                      setSkillForm((f) => ({ ...f, name: e.target.value }))
                    }
                  />
                  <Select
                    label="Category"
                    value={skillForm.category}
                    onChange={(e) =>
                      setSkillForm((f) => ({ ...f, category: e.target.value }))
                    }
                  >
                    <option value="Programming">Programming</option>
                    <option value="Data Science">Data Science</option>
                    <option value="AI/ML">AI/ML</option>
                    <option value="Web Development">Web Development</option>
                    <option value="Tools">Tools</option>
                  </Select>
                  <Select
                    label="Stage"
                    value={skillForm.status}
                    onChange={(e) =>
                      setSkillForm((f) => ({
                        ...f,
                        status: e.target.value as 'established' | 'learning',
                      }))
                    }
                  >
                    <option value="established">Established Skill</option>
                    <option value="learning">Learning / In Progress</option>
                  </Select>
                  <Input
                    label="Notes (Optional)"
                    placeholder="e.g. Learning / In Progress"
                    value={skillForm.notes}
                    onChange={(e) =>
                      setSkillForm((f) => ({ ...f, notes: e.target.value }))
                    }
                  />
                  <div className="flex gap-2 sm:col-span-4">
                    <Button type="submit">Save Skill</Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowSkillForm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {skills.map((s) => (
                <Card key={s.id} className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-semibold text-ink">{s.name}</p>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="text-xs text-ink-muted">{s.category}</span>
                      <Badge variant={s.status === 'learning' ? 'violet' : 'accent'}>
                        {s.status === 'learning' ? 'Learning' : 'Established'}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSkillForm({
                          id: s.id,
                          name: s.name,
                          category: s.category,
                          status: s.status,
                          notes: s.notes,
                        });
                        setShowSkillForm(true);
                      }}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => deleteSkill(s.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button
                size="sm"
                onClick={() => {
                  setCertForm({
                    id: undefined,
                    title: '',
                    category: 'Course',
                    issuer: '',
                    issue_date: '',
                    document_url: '',
                    verification_url: '',
                    description: '',
                  });
                  setShowCertForm(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Add Certification / Achievement
              </Button>
            </div>

            {showCertForm && (
              <Card>
                <form onSubmit={saveCertification} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Input
                      label="Certificate Title"
                      required
                      value={certForm.title}
                      onChange={(e) =>
                        setCertForm((f) => ({ ...f, title: e.target.value }))
                      }
                    />
                    <Select
                      label="Category"
                      value={certForm.category}
                      onChange={(e) =>
                        setCertForm((f) => ({ ...f, category: e.target.value }))
                      }
                    >
                      <option value="Course">Course</option>
                      <option value="Internship">Internship</option>
                      <option value="Hackathon">Hackathon</option>
                      <option value="Workshop">Workshop</option>
                      <option value="Achievement">Achievement</option>
                    </Select>
                    <Input
                      label="Issuing Organization"
                      required
                      value={certForm.issuer}
                      onChange={(e) =>
                        setCertForm((f) => ({ ...f, issuer: e.target.value }))
                      }
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Issue Date"
                      placeholder="e.g. August 2025"
                      value={certForm.issue_date}
                      onChange={(e) =>
                        setCertForm((f) => ({ ...f, issue_date: e.target.value }))
                      }
                    />
                    <Input
                      label="Verification Link"
                      placeholder="https://..."
                      value={certForm.verification_url}
                      onChange={(e) =>
                        setCertForm((f) => ({ ...f, verification_url: e.target.value }))
                      }
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 items-end">
                    <Input
                      label="Certificate Image/PDF URL"
                      value={certForm.document_url}
                      onChange={(e) =>
                        setCertForm((f) => ({ ...f, document_url: e.target.value }))
                      }
                    />
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-borderc bg-surface px-4 py-2.5 text-xs font-semibold text-ink hover:bg-surface-muted w-fit">
                      <Upload className="h-4 w-4 text-accent" />
                      Upload Certificate File
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.webp"
                        className="hidden"
                        onChange={(e) =>
                          uploadCertificate(
                            e.target.files?.[0] ?? null,
                            certForm.title || 'Certificate',
                            (url) => setCertForm((f) => ({ ...f, document_url: url }))
                          )
                        }
                      />
                    </label>
                  </div>
                  <Textarea
                    label="Description"
                    rows={2}
                    value={certForm.description}
                    onChange={(e) =>
                      setCertForm((f) => ({ ...f, description: e.target.value }))
                    }
                  />
                  <div className="flex gap-3">
                    <Button type="submit">Save Certification</Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowCertForm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            {certifications.map((c) => (
              <Card
                key={c.id}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-ink">{c.title}</span>
                    <Badge variant="accent">{c.category}</Badge>
                  </div>
                  <p className="text-xs text-ink-muted">
                    {c.issuer} · {c.issue_date}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setCertForm({
                        id: c.id,
                        title: c.title,
                        category: c.category,
                        issuer: c.issuer,
                        issue_date: c.issue_date,
                        document_url: c.document_url,
                        verification_url: c.verification_url,
                        description: c.description,
                      });
                      setShowCertForm(true);
                    }}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => deleteCertification(c.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
