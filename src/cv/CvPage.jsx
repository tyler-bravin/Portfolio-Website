/**
 * @file CvPage.jsx
 * @description /cv — an in-site viewer for the CV. Opens the version matching
 * the site theme (dark site → dark CV, light site → light CV), with a switcher
 * between the two, zoom, and buttons to download or open the PDF itself.
 *
 * Until a version is picked explicitly (the switcher, or ?v=light|dark in the
 * URL), the CV follows the site theme, including when it's toggled here.
 * @author Tyler Bravin
 */

import React, { useEffect, useRef, useState } from 'react';
import {
    FiArrowLeft, FiDownload, FiExternalLink, FiGithub, FiLinkedin, FiMail, FiMinus, FiPhone, FiPlus,
} from 'react-icons/fi';
import ThemeSwitcher from '../components/ThemeSwitcher';
import { useDarkMode } from '../hooks/useDarkMode';
import {
    CV_CONTACT,
    CV_DOWNLOAD_NAME,
    CV_VARIANTS,
    cvVariantForTheme,
    isCvVariant,
} from '../lib/cv';
import PdfPage, { loadPdf } from './PdfPage';
import { useZoom } from './useZoom';
import './CvPage.css';

// A4 in PDF points; replaced by the real size once the PDF loads.
const A4 = { width: 595.28, height: 841.89 };

const variantFromUrl = () => {
    const v = new URLSearchParams(window.location.search).get('v');
    return isCvVariant(v) ? v : null;
};

const percent = (z) => `${Math.round(z * 100)}%`;

const CONTACT_ICONS = { email: FiMail, phone: FiPhone, linkedin: FiLinkedin, github: FiGithub };

const CvPage = () => {
    const [theme, toggleTheme] = useDarkMode();
    const [picked, setPicked] = useState(variantFromUrl);
    const variant = picked ?? cvVariantForTheme(theme);
    const { file, note } = CV_VARIANTS[variant];

    const viewerRef = useRef(null);
    const fitRef = useRef(null);
    const sheetRef = useRef(null);
    const [pageSize, setPageSize] = useState(A4);
    const zoom = useZoom({ viewerRef, fitRef, sheetRef, pageSize });

    // Same favicon swap as the main page.
    useEffect(() => {
        document.getElementById('favicon')?.remove();
        const link = document.createElement('link');
        link.id = 'favicon';
        link.rel = 'icon';
        link.href = theme === 'dark' ? '/favicon.ico' : '/favicon-light.ico';
        document.head.appendChild(link);
    }, [theme]);

    // Keep an explicit pick in the URL so the link can be shared as-is.
    useEffect(() => {
        if (!picked) return;
        const url = new URL(window.location.href);
        url.searchParams.set('v', picked);
        window.history.replaceState(null, '', url);
    }, [picked]);

    // Once the first version is showing, fetch the other in the background.
    useEffect(() => {
        const other = variant === 'light' ? 'dark' : 'light';
        const timer = setTimeout(() => loadPdf(CV_VARIANTS[other].file).catch(() => {}), 1500);
        return () => clearTimeout(timer);
    }, [variant]);

    return (
        <div className="cv-page">
            <header className="cv-bar">
                <a href="/" className="cv-back" aria-label="tyler@bravin:~/cv$, back to tylerbravin.dev">
                    <FiArrowLeft aria-hidden="true" />
                    <span className="logo-user">tyler</span>
                    <span className="logo-at">@</span>
                    <span className="logo-host">bravin</span>
                    <span className="logo-path">:~/cv$</span>
                </a>
                <ThemeSwitcher theme={theme} toggleTheme={toggleTheme} />
            </header>

            <main className="cv-main">
                <div className="cv-toolbar">
                    <div className="cv-heading">
                        <span className="section-eyebrow">{'// curriculum vitae'}</span>
                        <h1>Tyler Bravin</h1>
                    </div>

                    <div className="cv-controls">
                        <div className="cv-switch" role="radiogroup" aria-label="CV version">
                            {Object.keys(CV_VARIANTS).map((key) => (
                                <button
                                    key={key}
                                    type="button"
                                    role="radio"
                                    aria-checked={variant === key}
                                    className={variant === key ? 'is-active' : ''}
                                    onClick={() => setPicked(key)}
                                >
                                    {key}
                                </button>
                            ))}
                        </div>
                        <a href={file} className="button button-ghost" target="_blank" rel="noopener noreferrer">
                            <FiExternalLink aria-hidden="true" /> Open PDF
                        </a>
                        <a href={file} className="button button-solid" download={CV_DOWNLOAD_NAME}>
                            <FiDownload aria-hidden="true" /> Download
                        </a>
                    </div>
                </div>

                <div className="cv-subbar">
                    <p className="cv-note">
                        {variant === 'light' ? (
                            <>showing the light version: {note}.</>
                        ) : (
                            <>
                                showing the dark version: {note}. printing?{' '}
                                <button type="button" className="cv-inline-link" onClick={() => setPicked('light')}>
                                    switch to light
                                </button>
                            </>
                        )}
                    </p>
                    <div className="cv-zoom" role="group" aria-label="Zoom">
                        <button
                            type="button"
                            onClick={zoom.zoomOut}
                            disabled={!zoom.canZoomOut}
                            aria-label="Zoom out"
                            title="Zoom out (Ctrl −)"
                        >
                            <FiMinus aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            className="cv-zoom-level"
                            onClick={zoom.fit}
                            title={`Fit to width (Ctrl 0) — now ${percent(zoom.scale)}`}
                            aria-label={`Zoom ${percent(zoom.scale)}${zoom.isFit ? ', fitted to width' : ''}. Reset to fit.`}
                        >
                            {zoom.isFit ? 'fit' : percent(zoom.scale)}
                        </button>
                        <button
                            type="button"
                            onClick={zoom.zoomIn}
                            disabled={!zoom.canZoomIn}
                            aria-label="Zoom in"
                            title="Zoom in (Ctrl +)"
                        >
                            <FiPlus aria-hidden="true" />
                        </button>
                    </div>
                </div>

                {/* Phones only: the CV's links as buttons big enough to tap. */}
                <nav className="cv-contact" aria-label="Contact links from the CV">
                    {CV_CONTACT.map(({ key, label, href }) => {
                        const Icon = CONTACT_ICONS[key];
                        const external = href.startsWith('http');
                        return (
                            <a
                                key={key}
                                href={href}
                                className="button button-ghost"
                                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                            >
                                <Icon aria-hidden="true" /> {label}
                            </a>
                        );
                    })}
                </nav>

                {/* Measures the column: "fit" makes the page exactly this wide. */}
                <div ref={fitRef} className="cv-fit-probe" aria-hidden="true" />
            </main>

            {/* Full window width, so a zoomed-in page can grow past the column
                and scroll sideways; at "fit" it lines up with the column. */}
            <div className="cv-viewer" ref={viewerRef}>
                <div className="cv-desk">
                    <div
                        className="cv-sheet"
                        ref={sheetRef}
                        style={{ width: zoom.sheetWidth, height: zoom.sheetHeight }}
                    >
                        <PdfPage
                            url={file}
                            width={zoom.sheetWidth}
                            title={`Tyler Bravin CV, ${variant} version`}
                            onPageSize={(size) => {
                                if (size.width !== pageSize.width || size.height !== pageSize.height) {
                                    setPageSize(size);
                                }
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CvPage;
