import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
  const vercelHost = env.VERCEL_PROJECT_PRODUCTION_URL;
  const siteUrl = (env.SITE_URL || (vercelHost ? `https://${vercelHost}` : '')).replace(/\/$/, '');

  return {
    plugins: [
      react(),
      tailwindcss(),
      { name: 'site-url', transformIndexHtml: (html: string) => html.replaceAll('%SITE_URL%', siteUrl) },
    ],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)/ },
              { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
            ],
          },
        },
      },
    },
    // Only a boolean reaches the browser. The key itself stays on the server.
    define: { __LLM_ENABLED__: JSON.stringify(Boolean(env.ANTHROPIC_API_KEY)) },
  };
});
