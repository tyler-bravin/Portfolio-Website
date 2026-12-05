/**
 * @file github.js
 * @description Small wrapper around the public GitHub REST API.
 *
 * Requests are deliberately unauthenticated. Anything exposed to Vite as a
 * VITE_* variable is inlined into the public JS bundle, so a token here would
 * be readable by every visitor. Instead, successful responses are cached in
 * sessionStorage so repeat views and modal opens don't spend the 60
 * requests/hour unauthenticated limit.
 */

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

    const response = await fetch(url, {
        headers: { Accept: asHtml ? 'application/vnd.github.v3.html+json' : 'application/vnd.github+json' },
    });
    if (!response.ok) {
        throw new Error(`GitHub API ${response.status} for ${url}`);
    }

    const body = asHtml ? await response.text() : await response.json();
    writeCache(key, body);
    return body;
}
