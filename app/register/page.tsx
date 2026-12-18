import type { Metadata } from 'next';
import { Suspense } from 'react';
import AuthShell from '@/components/AuthShell';

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Create a free HexaClouds client account.',
  alternates: { canonical: '/register' },
};

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <AuthShell mode="register" />
    </Suspense>
  );
}
