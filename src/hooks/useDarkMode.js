/**
 * @file useDarkMode.js
 * @description Light/dark theme state. The starting theme is set before the
 * page paints by /theme-init.js (saved choice, else the OS setting); this hook
 * picks it up from <html data-theme>, keeps it in sync, and saves the
 * visitor's choice once they actually toggle.
 *
 * Until they toggle, the site follows the OS setting, including when it
 * changes while the page is open.
 * @author Tyler Bravin
 */

import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'theme';
const LIGHT_QUERY = '(prefers-color-scheme: light)';
const THEME_COLOR = { dark: '#0e0e11', light: '#f5f4f0' };

const readSaved = () => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved === 'light' || saved === 'dark' ? saved : null;
    } catch {
        return null;
    }
};

const osTheme = () => (window.matchMedia?.(LIGHT_QUERY).matches ? 'light' : 'dark');

const initialTheme = () => {
    const fromInit = document.documentElement.getAttribute('data-theme');
    if (fromInit === 'light' || fromInit === 'dark') return fromInit;
    return readSaved() ?? osTheme();
};

/**
 * @returns {[string, Function]} The current theme ('light' | 'dark') and a
 * function that toggles it.
 *
 * @example
 * const [theme, toggleTheme] = useDarkMode();
 */
export const useDarkMode = () => {
    const [theme, setTheme] = useState(initialTheme);

    const toggleTheme = useCallback(() => {
        setTheme((current) => {
            const next = current === 'light' ? 'dark' : 'light';
            try {
                localStorage.setItem(STORAGE_KEY, next);
            } catch {
                /* storage blocked: the choice lasts for this page only */
            }
            return next;
        });
    }, []);

    // Follow OS changes until the visitor has made a choice of their own.
    useEffect(() => {
        const mq = window.matchMedia?.(LIGHT_QUERY);
        if (!mq) return undefined;
        const onChange = () => {
            if (!readSaved()) setTheme(mq.matches ? 'light' : 'dark');
        };
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, []);

    // Apply the theme: CSS keys off <html data-theme>, and the browser's UI
    // colour follows along on mobile.
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
    }, [theme]);

    return [theme, toggleTheme];
};
