/**
 * @file github.js
 * @description Small wrapper for the GitHub REST API calls the site makes.
 *
 * Requests don't go to api.github.com directly. They go to this site's own
 * /gh/ path, which nginx (deploy/nginx.conf) proxies to GitHub with an hour of
 * shared caching - and, if GITHUB_TOKEN is set on the server, authentication.
 * That keeps the token out of the browser entirely (anything exposed to Vite
 * as VITE_* is inlined into the public JS bundle), and means visitors never
 * spend GitHub's 60 requests/hour unauthenticated limit themselves.
 * In development the Vite dev server provides the same /gh/ proxy.
 *
 * Responses are also kept in sessionStorage for 10 minutes so reopening a
 * README modal doesn't refetch it.
 */

const GITHUB_API = 'https://api.github.com/';
const PROXY_PREFIX = '/gh/';

const CACHE_PREFIX = 'gh-cache:';
const CACHE_TTL_MS = 10 * 60 * 1000;

const readCache = (key) => {
    try {
        const raw = sessionStorage.getItem(CACHE_PREFIX + key);
        if (!raw) return undefined;
        const { at, body } = JSON.parse(raw);
        if (Date.now() - at > CACHE_TTL_MS) return undefined;
        return body;
    } catch {
        return undefined;
    }
};

const writeCache = (key, body) => {
    try {
        sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ at: Date.now(), body }));
    } catch {
        // Storage full or unavailable (private mode) - just skip caching.
    }
};

/**
 * Maps a GitHub API URL (including ones GitHub hands back, like a repo's
 * languages_url) onto this site's /gh/ proxy.
 */
const toProxyUrl = (url) =>
    url.startsWith(GITHUB_API) ? PROXY_PREFIX + url.slice(GITHUB_API.length) : url;

/**
 * Fetches a GitHub API URL, returning parsed JSON (or text when `asHtml` is set).
 * Throws on a non-2xx response so callers can fall back gracefully.
 *
 * @param {string} url Full api.github.com URL.
 * @param {{ asHtml?: boolean }} [options] Request rendered HTML instead of JSON.
 */
export async function githubFetch(url, { asHtml = false } = {}) {
    const key = `${asHtml ? 'html' : 'json'}:${url}`;
    const cached = readCache(key);
    if (cached !== undefined) return cached;

    const response = await fetch(toProxyUrl(url), {
        headers: { Accept: asHtml ? 'application/vnd.github.v3.html+json' : 'application/vnd.github+json' },
    });
    if (!response.ok) {
        throw new Error(`GitHub API ${response.status} for ${url}`);
    }

    const body = asHtml ? await response.text() : await response.json();
    writeCache(key, body);
    return body;
}
