/**
 * @file useHashScroll.js
 * @description Scrolls to the #section in the URL on arrival (e.g. /#projects
 * from another page, or /infra#stalwart from a home page tile).
 *
 * The browser's own jump happens before React has rendered the sections, and
 * the target keeps moving afterwards: content above it loads late (the GitHub
 * repo list) and reveal animations slide it into place. So it's re-pinned every
 * frame while the page settles, until the visitor scrolls themselves or a
 * couple of seconds pass.
 * @author Tyler Bravin
 */

import { useEffect } from 'react';

const SETTLE_MS = 2500;

export const useHashScroll = () => {
    useEffect(() => {
        let id = window.location.hash.slice(1);
        try {
            id = decodeURIComponent(id);
        } catch {
            /* malformed escapes (/#%): use it raw */
        }
        if (!id) return undefined;

        const target = () => document.getElementById(id);
        const jump = () => target()?.scrollIntoView({ behavior: 'instant', block: 'start' });

        // Layout shifts and transforms both move it, so check every frame.
        let frame = 0;
        const tick = () => {
            jump();
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);

        const stop = () => {
            cancelAnimationFrame(frame);
            clearTimeout(timer);
            ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((type) =>
                window.removeEventListener(type, stop)
            );
        };
        const timer = setTimeout(stop, SETTLE_MS);
        ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((type) =>
            window.addEventListener(type, stop, { passive: true })
        );
        return stop;
    }, []);
};
