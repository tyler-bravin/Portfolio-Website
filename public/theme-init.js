/*
 * Runs in <head> before anything paints, so the page never flashes the
 * wrong theme. Uses the visitor's saved choice if they've toggled the theme;
 * otherwise follows their OS setting. useDarkMode picks it up from here.
 *
 * Kept as a plain same-origin file (not inline) so the CSP can stay at
 * script-src 'self'.
 */
(function () {
    var theme;
    try {
        theme = localStorage.getItem('theme');
    } catch (e) {
        /* storage blocked: fall through to the OS setting */
    }
    if (theme !== 'light' && theme !== 'dark') {
        theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
            ? 'light'
            : 'dark';
    }
    document.documentElement.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f5f4f0' : '#0e0e11');
})();
