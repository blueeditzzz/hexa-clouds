import type { MetadataRoute } from 'next';
import { asset } from '@/lib/assets';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'HexaClouds — Next-Gen Game & Cloud Hosting',
    short_name: 'HexaClouds',
    description:
      'Powered by AMD Ryzen 9 7950X, Gen4 NVMe RAID-10, and 1.2 Tbps Anycast DDoS Protection across India & Global Edge.',
    start_url: asset('/'),
    display: 'standalone',
    background_color: '#05070a',
    theme_color: '#05070a',
    icons: [
      { src: asset('/icon.svg'), sizes: 'any', type: 'image/svg+xml' },
      { src: asset('/icon.png'), sizes: '256x256', type: 'image/png' },
    ],
  };
}
