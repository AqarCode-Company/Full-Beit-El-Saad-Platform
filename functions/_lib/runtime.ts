export interface D1ResultMeta {
  changes?: number;
  last_row_id?: number;
  duration?: number;
}

export interface D1Result<T = unknown> {
  results?: T[];
  success: boolean;
  meta?: D1ResultMeta;
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = unknown>(): Promise<T | null>;
  all<T = unknown>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<D1Result[]>;
}

export interface Env {
  DB: D1Database;
  ADMIN_PASSCODE?: string;
}

export interface PagesContext {
  request: Request;
  env: Env;
  params: Record<string, string | string[]>;
}

export type PagesFunction = (context: PagesContext) => Promise<Response> | Response;

const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'cache-control': 'no-store',
};

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      ...SECURITY_HEADERS,
    },
  });
}

export function failure(status: number, error: string, fields?: Record<string, string>): Response {
  return json(fields ? { error, fields } : { error }, status);
}

export function getDb(env: Env): D1Database {
  if (!env.DB) {
    throw new Error('The order database is not bound. Add the D1 binding named DB to the Pages project.');
  }
  return env.DB;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) {
    diff |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return diff === 0;
}

/**
 * The studio console is protected by a passcode stored as a Pages secret.
 * If the secret is missing the console stays closed rather than open.
 */
export function requireAdmin(request: Request, env: Env): Response | null {
  const configured = env.ADMIN_PASSCODE?.trim();
  if (!configured) {
    return failure(503, 'The studio console is not configured on this deployment.');
  }
  const supplied = (request.headers.get('x-admin-passcode') ?? '').trim();
  if (!supplied) return failure(401, 'Enter the studio passcode to continue.');
  if (!constantTimeEqual(supplied, configured)) {
    return failure(403, 'That studio passcode is not correct.');
  }
  return null;
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function normalizeEmail(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

export function digitsOnly(value: unknown): string {
  return typeof value === 'string' ? value.replace(/\D/g, '') : '';
}

export function makeReference(prefix: string): string {
  const year = new Date().getUTCFullYear();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${year}-${random}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}
