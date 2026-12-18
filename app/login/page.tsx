import type { Metadata } from 'next';
import { Suspense } from 'react';
import AuthShell from '@/components/AuthShell';

export const metadata: Metadata = {
  title: 'Client Login',
  description: 'Sign in to the HexaClouds client portal to enter the website, manage tickets and follow announcements.',
  alternates: { canonical: '/login' },
};

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <AuthShell mode="login" />
    </Suspense>
  );
}
