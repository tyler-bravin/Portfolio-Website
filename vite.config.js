import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
    // Loaded with an empty prefix so GITHUB_TOKEN (no VITE_ prefix) is readable
    // here, in Node. It's only used by the dev proxy below and is never
    // injected into the client bundle.
    const env = loadEnv(mode, process.cwd(), '');

    // Same /gh/ -> api.github.com proxy nginx provides in production
    // (deploy/nginx.conf), so `npm run dev` and `npm run preview` work as-is.
    const githubProxy = {
        '/gh': {
            target: 'https://api.github.com',
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/gh/, ''),
            headers: env.GITHUB_TOKEN ? { Authorization: `Bearer ${env.GITHUB_TOKEN}` } : {},
        },
    };

    return {
        plugins: [react()],
        server: {
            port: 3000,
            open: true,
            proxy: githubProxy,
        },
        preview: {
            proxy: githubProxy,
        },
    };
});
