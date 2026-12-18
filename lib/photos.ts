import photosJson from '@/data/photos.json';
import { asset } from '@/lib/assets';

export interface PhotoMeta {
  slug: string;
  file: string;
  title: string;
  page: string;
  width: number;
  height: number;
  author: string;
  license: string;
  licenseUrl: string;
  bytes: number;
}

const list = (photosJson as unknown as PhotoMeta[]).map((p) => ({ ...p, file: asset(p.file) }));
export const PHOTOS: Record<string, PhotoMeta> = Object.fromEntries(list.map((p) => [p.slug, p]));
export const PHOTO_LIST: PhotoMeta[] = list;
