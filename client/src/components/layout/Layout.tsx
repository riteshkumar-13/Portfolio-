import React, { useEffect, useState } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { Profile } from '@/types/portfolio';
import { apiRequest } from '@/lib/apiClient';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    apiRequest<{ profile: Profile }>('/api/profile')
      .then((res) => setProfile(res.profile))
      .catch(() => {});
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to main content
      </a>
      <Navbar fullName={profile?.full_name} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer profile={profile} />
    </div>
  );
}
