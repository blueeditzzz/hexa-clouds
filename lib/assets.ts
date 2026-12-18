/** Base path injected at build time (e.g. "/my-repo" on GitHub project pages, "" on a custom domain). */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '');

/** Prefix a public asset path with the deployment base path. External URLs and data URIs pass through. */
export function asset(path: string): string {
  if (!path) return path;
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:') || path.startsWith('blob:') || path.startsWith('mailto:')) return path;
  if (!path.startsWith('/')) return path;
  if (BASE_PATH && (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`))) return path;
  return `${BASE_PATH}${path}`;
}
