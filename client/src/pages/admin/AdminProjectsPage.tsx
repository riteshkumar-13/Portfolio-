import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, Trash2, Upload, X } from 'lucide-react';
import { apiRequest } from '@/lib/apiClient';
import { PortfolioDocument, Project } from '@/types/portfolio';
import { SEOHead } from '@/components/layout/SEOHead';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Select,
  Skeleton,
  Textarea,
} from '@/components/ui/Primitives';

interface ProjectFormState {
  id?: number;
  slug: string;
  title: string;
  tagline: string;
  category: Project['category'];
  status: Project['status'];
  problem_statement: string;
  objectives_text: string;
  tech_stack_text: string;
  features_text: string;
  development_process: string;
  challenges: string;
  solutions: string;
  results: string;
  screenshot_urls: string[];
  github_url: string;
  live_url: string;
  featured: boolean;
}

const emptyForm: ProjectFormState = {
  slug: '',
  title: '',
  tagline: '',
  category: 'Machine Learning',
  status: 'completed',
  problem_statement: '',
  objectives_text: '',
  tech_stack_text: '',
  features_text: '',
  development_process: '',
  challenges: '',
  solutions: '',
  results: '',
  screenshot_urls: [],
  github_url: '',
  live_url: '',
  featured: true,
};

function toSlug(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [form, setForm] = useState<ProjectFormState>(emptyForm);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ projects: Project[] }>('/api/projects');
      setProjects(res.projects);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load projects',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const startCreate = () => {
    setForm(emptyForm);
    setEditing(true);
    setFeedback(null);
  };

  const startEdit = (p: Project) => {
    setForm({
      id: p.id,
      slug: p.slug,
      title: p.title,
      tagline: p.tagline,
      category: p.category,
      status: p.status,
      problem_statement: p.problem_statement,
      objectives_text: p.objectives.join('\n'),
      tech_stack_text: p.tech_stack.join(', '),
      features_text: p.features.join('\n'),
      development_process: p.development_process,
      challenges: p.challenges,
      solutions: p.solutions,
      results: p.results,
      screenshot_urls: p.screenshot_urls,
      github_url: p.github_url,
      live_url: p.live_url,
      featured: p.featured,
    });
    setEditing(true);
    setFeedback(null);
  };

  const handleUploadScreenshot = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', `${form.title || 'Project'} Screenshot`);
    fd.append('doc_type', 'project_screenshot');
    fd.append('is_public', 'true');
    try {
      const res = await apiRequest<{ document: PortfolioDocument }>(
        '/api/admin/documents',
        { method: 'POST', body: fd }
      );
      setForm((f) => ({
        ...f,
        screenshot_urls: [...f.screenshot_urls, res.document.public_url],
      }));
      setFeedback({ type: 'success', text: 'Screenshot uploaded and attached.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Screenshot upload failed',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      slug: form.slug || toSlug(form.title),
      title: form.title,
      tagline: form.tagline,
      category: form.category,
      status: form.status,
      problem_statement: form.problem_statement,
      objectives: form.objectives_text
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      tech_stack: form.tech_stack_text
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      features: form.features_text
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      development_process: form.development_process,
      challenges: form.challenges,
      solutions: form.solutions,
      results: form.results,
      screenshot_urls: form.screenshot_urls,
      github_url: form.github_url,
      live_url: form.live_url,
      featured: form.featured,
    };

    try {
      if (form.id) {
        await apiRequest(`/api/admin/projects/${form.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setFeedback({ type: 'success', text: 'Project updated.' });
      } else {
        await apiRequest('/api/admin/projects', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setFeedback({ type: 'success', text: 'Project created.' });
      }
      setEditing(false);
      setForm(emptyForm);
      await load();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save project',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, title: string) => {
    if (!window.confirm(`Delete project "${title}"?`)) return;
    await apiRequest(`/api/admin/projects/${id}`, { method: 'DELETE' });
    setFeedback({ type: 'success', text: 'Project deleted.' });
    await load();
  };

  return (
    <>
      <SEOHead
        title="Manage Projects — Admin"
        description="Add, update, delete projects and upload project screenshots."
      />
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-ink">Projects Portfolio CMS</h1>
            <p className="text-sm text-ink-muted">
              Full case studies, status (`Completed`, `In Progress`, `Planned`), and
              screenshot uploads.
            </p>
          </div>
          {!editing && (
            <Button onClick={startCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              New Project
            </Button>
          )}
        </div>

        {feedback && <AlertBanner type={feedback.type} message={feedback.text} />}

        {editing && (
          <Card>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink">
                {form.id ? 'Edit Project' : 'Create Project'}
              </h2>
              <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
                <X className="h-4 w-4" />
                Cancel
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Project Title"
                  required
                  value={form.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setForm((f) => ({
                      ...f,
                      title,
                      slug: f.id ? f.slug : toSlug(title),
                    }));
                  }}
                />
                <Input
                  label="URL Slug"
                  required
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: toSlug(e.target.value) }))}
                />
              </div>

              <Input
                label="Short Tagline"
                required
                value={form.tagline}
                onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
              />

              <div className="grid gap-4 sm:grid-cols-3">
                <Select
                  label="Category"
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      category: e.target.value as Project['category'],
                    }))
                  }
                >
                  <option value="Artificial Intelligence">Artificial Intelligence</option>
                  <option value="Machine Learning">Machine Learning</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Web Development">Web Development</option>
                  <option value="Other">Other</option>
                </Select>

                <Select
                  label="Project Status"
                  value={form.status}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      status: e.target.value as Project['status'],
                    }))
                  }
                >
                  <option value="completed">Completed</option>
                  <option value="in_progress">In Progress</option>
                  <option value="planned">Planned</option>
                </Select>

                <Input
                  label="Technologies (comma-separated)"
                  placeholder="Python, Scikit-learn, Pandas"
                  value={form.tech_stack_text}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, tech_stack_text: e.target.value }))
                  }
                />
              </div>

              <Textarea
                label="Problem Statement"
                rows={3}
                value={form.problem_statement}
                onChange={(e) =>
                  setForm((f) => ({ ...f, problem_statement: e.target.value }))
                }
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Textarea
                  label="Objectives (one per line)"
                  rows={3}
                  value={form.objectives_text}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, objectives_text: e.target.value }))
                  }
                />
                <Textarea
                  label="Features (one per line)"
                  rows={3}
                  value={form.features_text}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, features_text: e.target.value }))
                  }
                />
              </div>

              <Textarea
                label="Development Process"
                rows={3}
                value={form.development_process}
                onChange={(e) =>
                  setForm((f) => ({ ...f, development_process: e.target.value }))
                }
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Textarea
                  label="Challenges"
                  rows={2}
                  value={form.challenges}
                  onChange={(e) => setForm((f) => ({ ...f, challenges: e.target.value }))}
                />
                <Textarea
                  label="Solutions"
                  rows={2}
                  value={form.solutions}
                  onChange={(e) => setForm((f) => ({ ...f, solutions: e.target.value }))}
                />
              </div>

              <Textarea
                label="Results & Evaluation Metrics"
                rows={2}
                value={form.results}
                onChange={(e) => setForm((f) => ({ ...f, results: e.target.value }))}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="GitHub Link"
                  placeholder="https://github.com/..."
                  value={form.github_url}
                  onChange={(e) => setForm((f) => ({ ...f, github_url: e.target.value }))}
                />
                <Input
                  label="Live Demo Link"
                  placeholder="https://..."
                  value={form.live_url}
                  onChange={(e) => setForm((f) => ({ ...f, live_url: e.target.value }))}
                />
              </div>

              {/* Screenshot Upload */}
              <div className="rounded-xl border border-borderc bg-surface p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">
                    Project Screenshots ({form.screenshot_urls.length})
                  </p>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-borderc bg-surface-card px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-muted">
                    <Upload className="h-3.5 w-3.5 text-accent" />
                    {uploading ? 'Uploading...' : 'Upload Screenshot'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        handleUploadScreenshot(e.target.files?.[0] ?? null)
                      }
                    />
                  </label>
                </div>
                {form.screenshot_urls.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {form.screenshot_urls.map((url, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-borderc bg-surface-card px-2.5 py-1 font-mono text-[11px] text-ink-muted"
                      >
                        {url.split('/').pop()}
                        <button
                          type="button"
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              screenshot_urls: f.screenshot_urls.filter(
                                (_, i) => i !== idx
                              ),
                            }))
                          }
                          className="text-rose-500 hover:text-rose-400"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                />
                Feature on Home Page
              </label>

              <div className="flex gap-3">
                <Button type="submit" loading={saving}>
                  {form.id ? 'Update Project' : 'Create Project'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {loading ? (
          <Skeleton className="h-56 w-full" />
        ) : projects.length === 0 ? (
          <EmptyState
            title="No projects yet"
            description="Create your first project case study."
            action={<Button onClick={startCreate}>Add Project</Button>}
          />
        ) : (
          <div className="space-y-3">
            {projects.map((p) => (
              <Card
                key={p.id}
                className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-ink">{p.title}</h3>
                    <Badge variant="accent">{p.category}</Badge>
                    <Badge
                      variant={
                        p.status === 'completed'
                          ? 'success'
                          : p.status === 'in_progress'
                            ? 'cyan'
                            : 'violet'
                      }
                    >
                      {p.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">{p.tagline}</p>
                </div>

                <div className="flex shrink-0 gap-2">
                  <Button variant="outline" size="sm" onClick={() => startEdit(p)}>
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(p.id, p.title)}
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
