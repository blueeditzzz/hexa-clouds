import type { Metadata } from 'next';
import LegalPageShell from '@/components/LegalPageShell';
import { settings } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How HexaClouds collects, uses and protects account, payment reference and server metadata.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <LegalPageShell
      eyebrow="LEGAL // PRIVACY"
      title="Privacy"
      accent="Policy."
      lede="HexaClouds collects only the details required to provision hosting services, process official payments and secure accounts."
      content={settings.privacyContent}
    />
  );
}
