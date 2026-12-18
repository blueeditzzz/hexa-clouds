import type { Metadata } from 'next';
import LegalPageShell from '@/components/LegalPageShell';
import { settings } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Refund Policy',
  description: 'HexaClouds refund policy: 24-hour refund window for paid server purchases requested through an official support ticket.',
  alternates: { canonical: '/refund' },
};

export default function RefundPage() {
  return (
    <LegalPageShell
      eyebrow="LEGAL // REFUNDS"
      title="Refund"
      accent="Policy."
      lede="Paid server purchases are eligible for a refund within 24 hours when requested through an official support ticket."
      content={settings.refundContent}
      extraTitle={settings.scamPolicyTitle}
      extraSubtitle={settings.scamPolicySubtitle}
      extraItems={settings.scamPolicyItems}
    />
  );
}
