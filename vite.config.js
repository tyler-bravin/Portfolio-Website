import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * One URL per page in dev and preview, matching deploy/nginx.conf:
 * /projects/wordle/ redirects to /projects/wordle (query string kept).
 * Runs before Vite's own middleware; the root and /gh/ are left alone.
 */
const stripTrailingSlash = () => {
    const redirect = (req, res, next) => {
        const [path, query] = req.url.split('?');
        if (path.length > 1 && path.endsWith('/') && !path.startsWith('/gh/') && !path.startsWith('/@')) {
            res.statusCode = 301;
            res.setHeader('Location', path.replace(/\/+$/, '') + (query ? `?${query}` : ''));
            res.end();
            return;
        }
        next();
    };
    return {
        name: 'strip-trailing-slash',
        // Block bodies on purpose: a function returned from these hooks is run
        // by Vite as a post-hook, and middlewares.use() returns one.
        configureServer(server) {
            server.middlewares.use(redirect);
        },
        configurePreviewServer(server) {
            server.middlewares.use(redirect);
        },
    };
};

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
        plugins: [react(), stripTrailingSlash()],
        // Several real pages, not one app: an unknown URL is a 404 in dev and
        // preview too (as with nginx), instead of the home page with a 200.
        appType: 'mpa',
        // Pages: the site, the CV viewer (nginx serves cv.html at /cv via
        // try_files $uri.html, and Vite's dev server does the same), and the
        // error pages nginx shows for 404 and 5xx.
        build: {
            rollupOptions: {
                input: {
                    main: 'index.html',
                    cv: 'cv.html',
                    infra: 'infra.html',
                    notes: 'notes.html',
                    'projects/ksb-litter': 'projects/ksb-litter.html',
                    'projects/study-hub': 'projects/study-hub.html',
                    'projects/wordle': 'projects/wordle.html',
                    'projects/calagopus-extensions': 'projects/calagopus-extensions.html',
                    'projects/dissertation': 'projects/dissertation.html',
                    notFound: '404.html',
                    serverError: '50x.html',
                },
            },
        },
        // pdf.js runs its worker as an ES module.
        worker: {
            format: 'es',
        },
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
