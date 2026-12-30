import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin, ViteDevServer } from 'vite';
import type { VercelRequest, VercelResponse } from '@vercel/node';

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

function wrapResponse(res: ServerResponse): VercelResponse {
  const vRes = res as VercelResponse;
  vRes.status = (code: number) => {
    res.statusCode = code;
    return vRes;
  };
  vRes.json = (data: unknown) => {
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
    }
    res.end(JSON.stringify(data));
    return vRes;
  };
  vRes.send = (data: unknown) => {
    if (typeof data === 'object' && data !== null && !Buffer.isBuffer(data)) {
      return vRes.json(data);
    }
    res.end(data as string | Buffer);
    return vRes;
  };
  return vRes;
}

function resolveApiTarget(pathname: string): {
  modulePath: string;
  params: Record<string, string>;
} | null {
  const clean = pathname.replace(/^\/api\/?/, '').replace(/\/+$/, '');
  const parts = clean ? clean.split('/') : [];

  if (parts.length === 1) {
    if (parts[0] === 'health') return { modulePath: '/api/health.ts', params: {} };
    if (parts[0] === 'contact') return { modulePath: '/api/contact.ts', params: {} };
    if (parts[0] === 'announcements') return { modulePath: '/api/announcements.ts', params: {} };
    if (parts[0] === 'jobs') return { modulePath: '/api/jobs.ts', params: {} };
    if (parts[0] === 'projects') return { modulePath: '/api/projects.ts', params: {} };
    if (parts[0] === 'applications') return { modulePath: '/api/applications.ts', params: {} };
  }

  if (parts.length === 2) {
    const [head, tail] = parts;
    if (head === 'auth') return { modulePath: '/api/auth/[action].ts', params: { action: tail } };
    if (head === 'students') return { modulePath: '/api/students/[action].ts', params: { action: tail } };
    if (head === 'ai') return { modulePath: '/api/ai/[action].ts', params: { action: tail } };
    if (head === 'admin' && tail === 'logs') return { modulePath: '/api/admin/logs.ts', params: {} };
    if (head === 'admin') return { modulePath: '/api/admin/[resource].ts', params: { resource: tail } };
    if (head === 'jobs') return { modulePath: '/api/jobs.ts', params: { id: tail } };
    if (head === 'projects') return { modulePath: '/api/projects.ts', params: { id: tail } };
    if (head === 'applications') return { modulePath: '/api/applications.ts', params: { id: tail } };
  }

  if (parts.length === 3 && parts[0] === 'admin') {
    return {
      modulePath: '/api/admin/[resource].ts',
      params: { resource: parts[1], id: parts[2] },
    };
  }

  return null;
}

export function vercelDevApiPlugin(): Plugin {
  return {
    name: 'vercel-dev-api-router',
    apply: 'serve',
    configureServer(server: ViteDevServer) {
      import('dotenv/config').catch(() => {});

      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api')) {
          next();
          return;
        }

        const url = new URL(req.url, 'http://localhost');
        const resolved = resolveApiTarget(url.pathname);
        if (!resolved) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: false, error: 'API route not found' }));
          return;
        }

        try {
          const mod = await server.ssrLoadModule(resolved.modulePath);
          const handler = mod.default as (r: VercelRequest, s: VercelResponse) => Promise<void> | void;

          const query: Record<string, string | string[]> = {};
          url.searchParams.forEach((val, key) => {
            query[key] = val;
          });
          Object.assign(query, resolved.params);

          const vReq = req as VercelRequest;
          vReq.query = query;
          vReq.body =
            req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH'
              ? await readJsonBody(req)
              : {};

          const vRes = wrapResponse(res);
          await handler(vReq, vRes);
          if (!res.writableEnded) {
            res.end();
          }
        } catch (err) {
          console.error('[dev-api error]', err);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
          }
          res.end(
            JSON.stringify({
              success: false,
              error: err instanceof Error ? err.message : 'Internal dev API error',
            })
          );
        }
      });
    },
  };
}
