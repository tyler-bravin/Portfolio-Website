/**
 * @file cv.js
 * @description The two CV PDFs and how the site picks between them. The light
 * version is print-friendly; the dark one matches the site's dark theme.
 * @author Tyler Bravin
 */

export const CV_VARIANTS = {
    light: {
        file: '/cv/Tyler-Bravin-CV-light.pdf',
        note: 'print-friendly',
    },
    dark: {
        file: '/cv/Tyler-Bravin-CV-dark.pdf',
        note: 'matches the site',
    },
};

// The CV's own links, offered as real buttons on small screens, where the
// links drawn on the scaled-down PDF are too small to tap.
export const CV_CONTACT = [
    { key: 'email', label: 'Email', href: 'mailto:tylerbravin02@gmail.com' },
    { key: 'phone', label: 'Call', href: 'tel:+447949960333' },
    { key: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/tyler-bravin-2780ab201' },
    { key: 'github', label: 'GitHub', href: 'https://github.com/tyler-bravin' },
];

// Both versions download under the same clean name.
export const CV_DOWNLOAD_NAME = 'Tyler-Bravin-CV.pdf';

export const isCvVariant = (value) => Object.hasOwn(CV_VARIANTS, value);

/**
 * The CV variant for a site theme ('light' | 'dark', as useDarkMode stores
 * it). Anything unexpected falls back to the print-friendly light version.
 */
export const cvVariantForTheme = (theme) => (theme === 'dark' ? 'dark' : 'light');
