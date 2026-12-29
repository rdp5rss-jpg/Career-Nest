import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createAiRouter } from './server/aiRouter.ts';

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));
  app.use('/api', createAiRouter());

  // Vite dev middleware or static dist serving
  const isProd =
    process.env.NODE_ENV === 'production' || process.env.npm_lifecycle_event === 'start';

  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (req: Request, res: Response, next) => {
        if (req.path.startsWith('/api/')) {
          next();
          return;
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Career Nest server running on http://0.0.0.0:${PORT}`);
    });
    return;
  }

  let viteMiddleware: ((req: Request, res: Response, next: (err?: unknown) => void) => void) | null =
    null;
  let viteInitError: unknown = null;

  const httpServer = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Career Nest dev server listening on http://0.0.0.0:${PORT}`);
  });

  const viteReadyPromise = (async () => {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: {
          middlewareMode: true,
          hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
        },
        appType: 'spa',
      });
      viteMiddleware = vite.middlewares;
    } catch (err) {
      viteInitError = err;
      console.error('Failed to initialize Vite dev middleware:', err);
    }
  })();

  app.use(async (req: Request, res: Response, next) => {
    if (req.path.startsWith('/api/')) {
      next();
      return;
    }
    if (!viteMiddleware && !viteInitError) {
      await viteReadyPromise;
    }
    if (viteInitError) {
      res.status(500).send('Dev middleware failed to initialize.');
      return;
    }
    if (viteMiddleware) {
      viteMiddleware(req, res, next);
      return;
    }
    next();
  });
}

startServer().catch((err) => {
  console.error('Failed to start Career Nest server:', err);
  process.exit(1);
});
