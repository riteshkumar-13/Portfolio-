import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { SEOHead } from '@/components/layout/SEOHead';
import { AlertBanner, Button, Card, Input } from '@/components/ui/Primitives';

export default function AdminLoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      navigate('/admin', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Admin Sign In — Ritesh Kumar Portfolio"
        description="Sign in to manage Ritesh Kumar's portfolio, academics, projects, and documents."
      />
      <div className="flex min-h-screen flex-col items-center justify-center bg-surface bg-aurora-grid px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Return to portfolio
          </Link>

          <Card className="p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-accent">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <h1 className="text-xl font-bold text-ink">Admin Dashboard</h1>
                <p className="text-xs text-ink-muted">
                  Server-verified session authentication
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && <AlertBanner type="error" message={error} />}

              <Input
                label="Admin Email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="admin@riteshkumar.dev"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <Input
                label="Password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <Button type="submit" loading={submitting} className="w-full" size="lg">
                <Lock className="h-4 w-4" aria-hidden="true" />
                Sign In
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
