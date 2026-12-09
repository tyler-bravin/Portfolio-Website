/**
 * @file useFavicon.js
 * @description Swaps the favicon to match the theme. The repo ships
 * favicon.ico (for the dark theme) and favicon-light.ico.
 * @author Tyler Bravin
 */

import { useEffect } from 'react';

export const useFavicon = (theme) => {
    useEffect(() => {
        document.getElementById('favicon')?.remove();
        const link = document.createElement('link');
        link.id = 'favicon';
        link.rel = 'icon';
        link.href = theme === 'dark' ? '/favicon.ico' : '/favicon-light.ico';
        document.head.appendChild(link);
    }, [theme]);
};
