import type { IncomingMessage, ServerResponse } from 'node:http';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite';

const API_ROUTE_MAP: Record<string, string> = {
  '/api/auth/login': '/api/auth/login.ts',
  '/api/auth/logout': '/api/auth/logout.ts',
  '/api/auth/session': '/api/auth/session.ts',
  '/api/universe': '/api/universe.ts',
  '/api/memories': '/api/memories.ts',
  '/api/memories/upload': '/api/memories/upload.ts',
  '/api/admin/auth': '/api/admin/[route].ts',
  '/api/admin/overview': '/api/admin/[route].ts',
  '/api/admin/boys': '/api/admin/[route].ts',
  '/api/admin/questions': '/api/admin/[route].ts',
  '/api/admin/settings': '/api/admin/[route].ts',
  '/api/admin/responses': '/api/admin/[route].ts',
  '/api/admin/upload': '/api/admin/[route].ts',
  '/api/admin/preview': '/api/admin/[route].ts',
  '/api/game/state': '/api/game/[action].ts',
  '/api/game/submit': '/api/game/[action].ts',
};

function localLoveApiPlugin(mode: string): Plugin {
  const loaded = loadEnv(mode, process.cwd(), '');
  const serverEnvKeys = [
    'LOVE_SECRET_PASSWORD',
    'AUTH_TOKEN_SECRET',
    'BLOB_READ_WRITE_TOKEN',
    'PUBLIC_BLOB_READ_WRITE_TOKEN',
    'SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY',
    'JEALOUS_ADMIN_KEY',
    'OWNER_DASHBOARD_PASSWORD',
  ];
  for (const key of serverEnvKeys) {
    if (loaded[key] && !process.env[key]) {
      process.env[key] = loaded[key];
    }
  }

  return {
    name: 'local-love-api-middleware',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(
        async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
          const urlPath = req.url?.split('?')[0] ?? '';
          const modulePath = API_ROUTE_MAP[urlPath];
          if (!modulePath) {
            next();
            return;
          }

          try {
            const mod = (await server.ssrLoadModule(modulePath)) as {
              default: (
                request: IncomingMessage,
                response: ServerResponse
              ) => Promise<void> | void;
            };
            await mod.default(req, res);
          } catch (err) {
            console.error('[local-love-api] Error handling', urlPath, err);
            if (!res.headersSent) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(
                JSON.stringify({ ok: false, error: 'Internal API error' })
              );
            }
          }
        }
      );
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), localLoveApiPlugin(mode)],
  server: {
    port: 5173,
  },
}));
