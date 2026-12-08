/**
 * @file error.js
 * @description Fills the 404 page's fake terminal with the path the visitor
 * actually asked for. textContent only, so nothing in the URL can inject HTML.
 * @author Tyler Bravin
 */

let path = window.location.pathname;
try {
    path = decodeURIComponent(path);
} catch {
    /* malformed escapes: show it raw */
}
path = path.replace(/^\/+/, '') || '/';
if (path.length > 48) path = `${path.slice(0, 45)}...`;

document.querySelectorAll('[data-path]').forEach((el) => {
    el.textContent = path;
});
