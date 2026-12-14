import React, { useCallback, useEffect, useState } from 'react';
import {
  Download,
  Eye,
  EyeOff,
  FileText,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { apiRequest, buildApiUrl, resolveAssetUrl } from '@/lib/apiClient';
import { PortfolioDocument } from '@/types/portfolio';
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
} from '@/components/ui/Primitives';

export default function AdminDocumentsPage() {
  const [docs, setDocs] = useState<PortfolioDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState<PortfolioDocument['doc_type']>('marksheet');
  const [isPublic, setIsPublic] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ documents: PortfolioDocument[] }>(
        '/api/admin/documents'
      );
      setDocs(res.documents);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load uploads',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setFeedback({ type: 'error', text: 'Select a file to upload.' });
      return;
    }

    setUploading(true);
    setFeedback(null);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', title.trim() || file.name);
    fd.append('doc_type', docType);
    fd.append('is_public', String(isPublic));

    try {
      await apiRequest('/api/admin/documents', { method: 'POST', body: fd });
      setTitle('');
      setFile(null);
      setFeedback({ type: 'success', text: 'File uploaded and persisted.' });
      await load();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Upload failed',
      });
    } finally {
      setUploading(false);
    }
  };

  const toggleVisibility = async (doc: PortfolioDocument) => {
    await apiRequest(`/api/admin/documents/${doc.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_public: !doc.is_public }),
    });
    await load();
  };

  const handleDelete = async (doc: PortfolioDocument) => {
    if (!window.confirm(`Delete "${doc.title}"?`)) return;
    await apiRequest(`/api/admin/documents/${doc.id}`, { method: 'DELETE' });
    setFeedback({ type: 'success', text: 'Document deleted.' });
    await load();
  };

  return (
    <>
      <SEOHead
        title="Uploads & Resume PDF — Admin"
        description="Upload marksheets, certificates, screenshots, or a custom Resume PDF override."
      />
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-ink">
              Document Uploads &amp; Resume PDF
            </h1>
            <p className="text-sm text-ink-muted">
              Upload marksheets, certificates, project screenshots, or a custom Resume
              PDF override.
            </p>
          </div>
          <a
            href={buildApiUrl('/api/resume/pdf?mode=generated')}
            download
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download Live Generated PDF
          </a>
        </div>

        {feedback && <AlertBanner type={feedback.type} message={feedback.text} />}

        <Card>
          <h2 className="text-lg font-bold text-ink">Upload New File</h2>
          <form onSubmit={handleUpload} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Title"
                required
                placeholder="B.Tech Semester 1 Marksheet"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <Select
                label="Category"
                value={docType}
                onChange={(e) =>
                  setDocType(e.target.value as PortfolioDocument['doc_type'])
                }
              >
                <option value="marksheet">Academic Marksheet</option>
                <option value="certificate">Certificate</option>
                <option value="project_screenshot">Project Screenshot</option>
                <option value="profile_photo">Profile Photograph</option>
                <option value="resume_override">Custom Resume PDF Override</option>
                <option value="other">Other</option>
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 items-center">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink">
                  File (PDF, PNG, JPG, WEBP, TXT — max 10MB)
                </label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.txt"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-sm text-ink-muted file:mr-3 file:rounded-xl file:border-0 file:bg-blue-500/10 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-accent hover:file:bg-blue-500/20"
                />
              </div>

              <label className="mt-4 flex items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                />
                Publicly visible on Academics / Portfolio galleries
              </label>
            </div>

            <Button type="submit" loading={uploading}>
              <UploadCloud className="h-4 w-4" aria-hidden="true" />
              Upload Document
            </Button>
          </form>
        </Card>

        {loading ? (
          <Skeleton className="h-44 w-full" />
        ) : docs.length === 0 ? (
          <EmptyState
            title="No files uploaded yet"
            description="Upload academic marksheets, certificates, or screenshots above."
          />
        ) : (
          <div className="space-y-3">
            {docs.map((doc) => (
              <Card
                key={doc.id}
                className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <FileText className="mt-1 h-5 w-5 shrink-0 text-accent" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-ink">{doc.title}</p>
                      <Badge variant="accent">{doc.doc_type}</Badge>
                      <Badge variant={doc.is_public ? 'success' : 'default'}>
                        {doc.is_public ? 'Public' : 'Private'}
                      </Badge>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-ink-muted">
                      {doc.file_name} · {(doc.file_size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={resolveAssetUrl(doc.public_url)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-borderc px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted"
                  >
                    Open
                  </a>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleVisibility(doc)}
                    aria-label="Toggle public visibility"
                  >
                    {doc.is_public ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(doc)}>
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
