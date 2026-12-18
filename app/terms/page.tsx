import type { Metadata } from 'next';
import LegalPageShell from '@/components/LegalPageShell';
import { settings } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Terms & Scam Policy',
  description: 'HexaClouds terms and conditions, refund window and official payment scam policy.',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <LegalPageShell
      eyebrow="LEGAL // TERMS"
      title="Terms &"
      accent="Scam Policy."
      lede="The rules for paid servers, free hosting rewards and safe payments. Read this before you order."
      content={settings.termsContent}
      extraTitle={settings.scamPolicyTitle}
      extraSubtitle={settings.scamPolicySubtitle}
      extraItems={settings.scamPolicyItems}
    />
  );
}
