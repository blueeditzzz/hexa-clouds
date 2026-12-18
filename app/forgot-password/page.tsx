import type { Metadata } from 'next';
import { Suspense } from 'react';
import AuthShell from '@/components/AuthShell';

export const metadata: Metadata = {
  title: 'Forgot Password',
  description: 'Request a secure HexaClouds password reset link.',
  alternates: { canonical: '/forgot-password' },
};

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={null}>
      <AuthShell mode="forgot" />
    </Suspense>
  );
}
