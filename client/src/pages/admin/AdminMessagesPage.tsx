import { useCallback, useEffect, useState } from 'react';
import { Archive, Check, Mail, Trash2 } from 'lucide-react';
import { apiRequest } from '@/lib/apiClient';
import { ContactMessage } from '@/types/portfolio';
import { SEOHead } from '@/components/layout/SEOHead';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  EmptyState,
  Skeleton,
} from '@/components/ui/Primitives';

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read' | 'archived'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<{ messages: ContactMessage[] }>(
        '/api/admin/messages'
      );
      setMessages(res.messages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load enquiries');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (id: number, status: ContactMessage['status']) => {
    await apiRequest(`/api/admin/messages/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await load();
  };

  const deleteMessage = async (id: number) => {
    if (!window.confirm('Delete this enquiry permanently?')) return;
    await apiRequest(`/api/admin/messages/${id}`, { method: 'DELETE' });
    await load();
  };

  const visible =
    filter === 'all' ? messages : messages.filter((m) => m.status === filter);

  return (
    <>
      <SEOHead
        title="Contact Enquiries — Admin"
        description="Manage job opportunity and collaboration enquiries."
      />
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-ink">Contact Enquiries Inbox</h1>
            <p className="text-sm text-ink-muted">
              Review job opportunity and collaboration requests.
            </p>
          </div>
          <div className="flex gap-1.5">
            {(['all', 'unread', 'read', 'archived'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize ${
                  filter === f
                    ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                    : 'border border-borderc bg-surface-card text-ink-muted hover:text-ink'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {error && <AlertBanner type="error" message={error} onRetry={load} />}

        {loading ? (
          <Skeleton className="h-48 w-full" />
        ) : visible.length === 0 ? (
          <EmptyState
            title="No enquiries here"
            description="No contact messages match the selected status filter."
          />
        ) : (
          <div className="space-y-4">
            {visible.map((msg) => (
              <Card key={msg.id} className="p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
                      <h3 className="font-bold text-ink">{msg.subject}</h3>
                      <Badge variant="violet">{msg.inquiry_type}</Badge>
                      <Badge
                        variant={
                          msg.status === 'unread'
                            ? 'warning'
                            : msg.status === 'read'
                              ? 'success'
                              : 'default'
                        }
                      >
                        {msg.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      From <strong className="text-ink">{msg.sender_name}</strong> (
                      <a
                        href={`mailto:${msg.sender_email}`}
                        className="text-accent hover:underline"
                      >
                        {msg.sender_email}
                      </a>
                      ){msg.company ? ` · ${msg.company}` : ''}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-ink-muted">
                    {new Date(msg.created_at).toLocaleDateString()}
                  </span>
                </div>

                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink">
                  {msg.message}
                </p>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-borderc/60 pt-3">
                  {msg.status !== 'read' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateStatus(msg.id, 'read')}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Mark Read
                    </Button>
                  )}
                  {msg.status !== 'archived' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateStatus(msg.id, 'archived')}
                    >
                      <Archive className="h-3.5 w-3.5" />
                      Archive
                    </Button>
                  )}
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => deleteMessage(msg.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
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
