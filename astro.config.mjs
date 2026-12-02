import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';
import path from 'node:path';

function servePublicPdfInDev() {
  return {
    name: 'serve-public-pdf-in-dev',
    enforce: /** @type {const} */ ('post'),
    configureServer(server) {
      return () => {
        server.middlewares.stack.unshift({
          route: '',
          handle(req, res, next) {
            const cleanUrl = (req.url || '').split('?')[0];
            if (!cleanUrl.toLowerCase().endsWith('.pdf')) {
              return next();
            }
            const safeRel = path
              .normalize(cleanUrl)
              .replace(/^(\.\.(\/|\\|$))+/, '')
              .replace(/^[/\\]+/, '');
            const filePath = path.join(process.cwd(), 'public', safeRel);
            if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/pdf');
              res.setHeader('Content-Disposition', `inline; filename="${path.basename(filePath)}"`);
              fs.createReadStream(filePath).pipe(res);
              return;
            }
            next();
          },
        });
      };
    },
  };
}

// https://astro.build/config
export default defineConfig({
  site: process.env.SITE_URL || 'https://SailokeshNalabothu.github.io',
  base: process.env.BASE_PATH || '/',
  integrations: [react(), sitemap()],
  vite: {
    plugins: [servePublicPdfInDev()],
  },
});
