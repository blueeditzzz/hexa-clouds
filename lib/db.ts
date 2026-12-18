import 'server-only';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { CatalogPlan, FaqItem } from '@/lib/catalog';

export const DATA_DIR = path.join(process.cwd(), 'data');
export const DB_DIR = path.join(DATA_DIR, 'db');
export const STORE_FILE = path.join(DB_DIR, 'store.json');
export const BACKUP_DIR = path.join(DATA_DIR, 'backups');
export const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');

export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  role: 'user' | 'admin';
  displayName: string;
  bio: string;
  disabled: boolean;
  emailVerified: boolean;
  emailVerifiedAt?: string;
  createdAt: string;
}

export interface SessionRecord {
  id: string; // sha256 of cookie token
  userId: string;
  kind: 'client' | 'admin';
  createdAt: string;
  expiresAt: string;
}

export interface EmailTokenRecord {
  tokenHash: string; // sha256 of the token sent by email
  userId: string;
  kind: 'verify';
  createdAt: string;
  expiresAt: string;
}

export interface ResetRecord {
  tokenHash: string;
  userId: string;
  expiresAt: string;
}

export interface ImageRecord {
  id: string;
  url: string;
  name: string;
  alt: string;
  attribution: string;
  license: string;
  source: string;
  bytes?: number;
  uploadedAt?: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  date: string;
  pinned: boolean;
  published: boolean;
}

export interface TicketRecord {
  id: string;
  userId: string;
  subject: string;
  message: string;
  status: 'open' | 'closed';
  createdAt: string;
  updatedAt: string;
}

export interface MessageRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

export interface AuditRecord {
  id: string;
  at: string;
  actor: string;
  action: string;
  detail: string;
}

export interface SourceVersion {
  id: string;
  file: string;
  at: string;
  actor: string;
  message: string;
  content: string;
  backup: boolean;
}

export interface BackupRecord {
  id: string;
  at: string;
  actor: string;
  note: string;
  files: number;
  storeBytes: number;
}

export interface ThemeConfig {
  accent: string;
  accentBright: string;
  accent2: string;
  bg: string;
  panel: string;
  text: string;
}

export interface Store {
  version: number;
  users: User[];
  sessions: SessionRecord[];
  resets: ResetRecord[];
  emailTokens: EmailTokenRecord[];
  planOverrides: Record<string, Record<string, unknown>>;
  deletedPlans: string[];
  customPlans: CatalogPlan[];
  settings: Record<string, unknown>;
  content: Record<string, string>;
  theme: ThemeConfig;
  faqs: FaqItem[] | null;
  announcements: Announcement[];
  images: ImageRecord[];
  tickets: TicketRecord[];
  messages: MessageRecord[];
  notifications: NotificationRecord[];
  audit: AuditRecord[];
  sourceHistory: SourceVersion[];
  backups: BackupRecord[];
}

export const DEFAULT_THEME: ThemeConfig = {
  accent: '#63e6ff',
  accentBright: '#a9f4ff',
  accent2: '#9782ff',
  bg: '#040608',
  panel: '#0a1017',
  text: '#eaf3f8',
};

export const DEFAULT_CONTENT: Record<string, string> = {
  heroTitleLines: 'YOUR\nINFRASTRUCTURE.\nYOUR RULES.\nYOUR UNIVERSE.',
  heroSummary:
    'Deploy powerful game servers and cloud infrastructure with HEXACLOUDS. Powered by AMD Ryzen 9 7950X, Gen4 NVMe RAID-10, and 1.2 Tbps Anycast DDoS Protection across India & Global Edge.',
  heroPrimaryCta: 'Explore Plans',
  heroSecondaryCta: 'Client Dashboard',
  gameHostingEyebrow: 'GAME HOSTING // MINECRAFT',
  gameHostingTitle: 'Worlds that stay online when your whole squad joins.',
  gameHostingLede:
    'High-clock Ryzen and Xeon nodes, NVMe storage and inline DDoS filtering, built for Minecraft Java & Bedrock servers from small survival worlds to modpack communities.',
  vpsHostingEyebrow: 'VPS // CLOUD COMPUTE',
  vpsHostingTitle: 'Root access. Dedicated resources. No noisy neighbours.',
  vpsHostingLede:
    'Delhi Ryzen 9 and Xeon Platinum virtual servers with full root access, Gen4 NVMe storage and a dedicated IPv4 option, for bots, apps, game panels and production workloads.',
  faqsIntro: '',
};

export function newId(prefix = ''): string {
  return `${prefix}${crypto.randomBytes(8).toString('hex')}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

async function defaultImages(): Promise<ImageRecord[]> {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, 'photos.json'), 'utf8');
    const photos = JSON.parse(raw) as {
      slug: string;
      file: string;
      title: string;
      author: string;
      license: string;
      licenseUrl?: string;
      page: string;
      bytes?: number;
    }[];
    return photos.map((p) => ({
      id: `photo-${p.slug}`,
      url: p.file,
      name: p.title,
      alt: p.title.replace(/\.(jpe?g|png)$/i, '').replace(/[_-]+/g, ' '),
      attribution: p.author,
      license: p.license,
      source: p.page,
      bytes: p.bytes,
    }));
  } catch {
    return [];
  }
}

async function createDefaultStore(): Promise<Store> {
  return {
    version: 1,
    users: [],
    sessions: [],
    resets: [],
    emailTokens: [],
    planOverrides: {},
    deletedPlans: [],
    customPlans: [],
    settings: {},
    content: { ...DEFAULT_CONTENT },
    theme: { ...DEFAULT_THEME },
    faqs: null,
    announcements: [
      {
        id: newId('ann-'),
        title: 'Welcome to the HexaClouds dashboard',
        body: 'This panel is the new client area for HexaClouds. Ordering and deployments now start in the official Discord server. Live service provisioning is not connected to this panel yet.',
        date: nowIso(),
        pinned: true,
        published: true,
      },
    ],
    images: await defaultImages(),
    tickets: [],
    messages: [],
    notifications: [],
    audit: [],
    sourceHistory: [],
    backups: [],
  };
}

async function ensureStore(): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });
  await fs.mkdir(BACKUP_DIR, { recursive: true });
  try {
    await fs.access(STORE_FILE);
  } catch {
    const fresh = await createDefaultStore();
    await fs.writeFile(STORE_FILE, JSON.stringify(fresh, null, 2), 'utf8');
  }
}

export async function readStore(): Promise<Store> {
  await ensureStore();
  const raw = await fs.readFile(STORE_FILE, 'utf8');
  const parsed = JSON.parse(raw) as Partial<Store>;
  const base = await createDefaultStore();
  return {
    ...base,
    ...parsed,
    content: { ...DEFAULT_CONTENT, ...(parsed.content || {}) },
    theme: { ...DEFAULT_THEME, ...(parsed.theme || {}) },
    settings: { ...(parsed.settings || {}) },
    planOverrides: { ...(parsed.planOverrides || {}) },
    deletedPlans: parsed.deletedPlans || [],
    customPlans: parsed.customPlans || [],
    users: (parsed.users || []).map((u) => ({ ...u, emailVerified: u.emailVerified ?? u.role === 'admin' })),
    emailTokens: (parsed.emailTokens || []).filter((t) => new Date(t.expiresAt).getTime() > Date.now()),
    sessions: parsed.sessions || [],
    resets: parsed.resets || [],
    images: parsed.images ?? base.images,
    tickets: parsed.tickets || [],
    messages: parsed.messages || [],
    notifications: parsed.notifications || [],
    audit: parsed.audit || [],
    sourceHistory: parsed.sourceHistory || [],
    backups: parsed.backups || [],
  };
}

export async function writeStore(store: Store): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });
  const tmp = `${STORE_FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(store, null, 2), 'utf8');
  await fs.rename(tmp, STORE_FILE);
}

let writeQueue: Promise<unknown> = Promise.resolve();

/** Serialized read-modify-write so concurrent requests cannot lose changes. */
export function mutateStore<T>(mutator: (store: Store) => T | Promise<T>): Promise<T> {
  const run = writeQueue.then(async () => {
    const store = await readStore();
    const result = await mutator(store);
    await writeStore(store);
    return result;
  });
  writeQueue = run.catch(() => undefined);
  return run;
}

export function recordAudit(store: Store, actor: string, action: string, detail: string): void {
  store.audit.unshift({ id: newId('aud-'), at: nowIso(), actor, action, detail });
  if (store.audit.length > 500) store.audit.length = 500;
}
