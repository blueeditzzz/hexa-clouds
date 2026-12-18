import type { Metadata } from 'next';
import { Suspense } from 'react';
import AuthShell from '@/components/AuthShell';

export const metadata: Metadata = {
  title: 'Reset Password',
  description: 'Set a new password for your HexaClouds client account.',
  alternates: { canonical: '/reset-password' },
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <AuthShell mode="reset" />
    </Suspense>
  );
}
