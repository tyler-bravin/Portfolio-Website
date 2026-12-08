/**
 * @file PdfPage.jsx
 * @description Renders the first page of a PDF with pdf.js at a given CSS
 * width: a canvas, a text layer so the text can be selected and copied, and
 * the PDF's own links (site, GitHub, LinkedIn, email, phone) as real anchors.
 *
 * The component fills its parent; the parent sets the size. When the width
 * changes (zooming), the existing canvas is stretched immediately and a sharp
 * re-render follows once the zoom settles, so zooming never stutters.
 *
 * Why not an <iframe>? The site's CSP (frame-ancestors 'none', X-Frame-Options
 * DENY, object-src 'none') blocks framing the PDF, and mobile browsers don't
 * render PDFs inside frames anyway. Drawing it ourselves works everywhere.
 * @author Tyler Bravin
 */

import React, { useEffect, useRef, useState } from 'react';
import * as pdfjs from 'pdfjs-dist';
// ?worker&url bundles the worker as a .js file: nginx's mime.types has no
// entry for .mjs, and with nosniff the browser refuses to run a worker that
// isn't served as JavaScript.
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?worker&url';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

// One load per file for the life of the page, so switching versions back and
// forth is instant after the first time.
const documents = new Map();

export const loadPdf = (url) => {
    if (!documents.has(url)) {
        // isEvalSupported: false keeps pdf.js inside our CSP (no 'unsafe-eval').
        const promise = pdfjs.getDocument({ url, isEvalSupported: false }).promise;
        promise.catch(() => documents.delete(url));
        documents.set(url, promise);
    }
    return documents.get(url);
};

// Only these link targets from the PDF become anchors.
const SAFE_LINK = /^(https?:|mailto:|tel:)/i;

// Canvas pixel budget: iOS Safari refuses canvases above ~16.7M pixels.
const MAX_CANVAS_PIXELS = 16e6;

// How long the width has to stay put before a sharp re-render.
const SETTLE_MS = 160;

// Links drawn on the page are only made clickable once they're at least this
// tall. Scaled down on a phone they'd be a few pixels high, too small to tap;
// the page offers real contact buttons there instead (see CvPage).
const MIN_LINK_PX = 16;

/**
 * @param {object} props
 * @param {string} props.url PDF to show.
 * @param {number} props.width CSS width in px to render the page at.
 * @param {string} props.title Accessible name for the page.
 * @param {(size: {width: number, height: number}) => void} [props.onPageSize]
 *   Called with the page's size in PDF points once it's known.
 */
const PdfPage = ({ url, width, title, onPageSize }) => {
    const layersRef = useRef(null);
    const renderedUrlRef = useRef(null);
    const onPageSizeRef = useRef(onPageSize);
    onPageSizeRef.current = onPageSize;
    const [status, setStatus] = useState('loading'); // loading | ready | error
    const [renderedWidth, setRenderedWidth] = useState(0);
    const [links, setLinks] = useState([]);

    useEffect(() => {
        if (!width) return undefined;
        let cancelled = false;
        let renderTask;
        let textLayer;
        setStatus((s) => (s === 'error' ? 'loading' : s));

        const run = async () => {
            try {
                const doc = await loadPdf(url);
                const page = await doc.getPage(1);
                if (cancelled) return;

                const base = page.getViewport({ scale: 1 });
                onPageSizeRef.current?.({ width: base.width, height: base.height });

                const scale = width / base.width;
                const viewport = page.getViewport({ scale });
                // Draw at 2x or more even on 1x screens: small text on a
                // canvas is noticeably crisper supersampled.
                const wanted = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
                const dpr = Math.min(wanted, Math.sqrt(MAX_CANVAS_PIXELS / (viewport.width * viewport.height)));

                // Draw off-screen, then swap in: the old page stays visible
                // until the new one is ready, so nothing ever flashes blank.
                const canvas = document.createElement('canvas');
                canvas.width = Math.floor(viewport.width * dpr);
                canvas.height = Math.floor(viewport.height * dpr);
                canvas.setAttribute('aria-hidden', 'true');
                renderTask = page.render({
                    canvas,
                    viewport,
                    transform: [dpr, 0, 0, dpr, 0, 0],
                });
                await renderTask.promise;

                const textDiv = document.createElement('div');
                textDiv.className = 'textLayer';
                textDiv.style.setProperty('--total-scale-factor', String(scale));
                textLayer = new pdfjs.TextLayer({
                    textContentSource: page.streamTextContent(),
                    container: textDiv,
                    viewport,
                });
                await textLayer.render();

                const annotations = await page.getAnnotations({ intent: 'display' });
                if (cancelled) return;

                layersRef.current.replaceChildren(canvas, textDiv);
                renderedUrlRef.current = url;
                setRenderedWidth(width);
                setLinks(
                    annotations
                        .filter((a) => a.subtype === 'Link' && a.url && SAFE_LINK.test(a.url))
                        .map((a, i) => {
                            const [x1, y1] = viewport.convertToViewportPoint(a.rect[0], a.rect[1]);
                            const [x2, y2] = viewport.convertToViewportPoint(a.rect[2], a.rect[3]);
                            // Percentages, so links stay put while zooming.
                            return {
                                key: `${i}-${a.url}`,
                                url: a.url,
                                left: (Math.min(x1, x2) / viewport.width) * 100,
                                top: (Math.min(y1, y2) / viewport.height) * 100,
                                width: (Math.abs(x2 - x1) / viewport.width) * 100,
                                height: (Math.abs(y2 - y1) / viewport.height) * 100,
                                // Height as a fraction of the page width, to
                                // work out its size at any zoom.
                                heightPerWidth: Math.abs(y2 - y1) / viewport.width,
                            };
                        })
                );
                setStatus('ready');
            } catch (error) {
                if (cancelled || error?.name === 'RenderingCancelledException') return;
                console.error('Could not render the CV', error);
                setStatus('error');
            }
        };

        // A new file renders straight away; a new width (zooming) waits until
        // the zoom settles, while the current canvas is stretched to fit.
        const timer = setTimeout(run, renderedUrlRef.current === url ? SETTLE_MS : 0);

        return () => {
            cancelled = true;
            clearTimeout(timer);
            renderTask?.cancel();
            textLayer?.cancel();
        };
    }, [url, width]);

    // While stretched, the text layer no longer lines up; hide it until the
    // sharp render lands.
    const stale = status === 'ready' && renderedWidth !== width;

    return (
        <div
            className={`pdf-frame pdf-${status}${stale ? ' pdf-stale' : ''}`}
            role="document"
            aria-label={title}
            aria-busy={status === 'loading'}
        >
            <div ref={layersRef} className="pdf-layers" />
            {status === 'ready' && (
                <div className="pdf-links">
                    {links.filter((link) => link.heightPerWidth * width >= MIN_LINK_PX).map((link) => {
                        const external = /^https?:/i.test(link.url);
                        const label = link.url.replace(/^(mailto|tel):/i, '');
                        return (
                            <a
                                key={link.key}
                                href={link.url}
                                style={{
                                    left: `${link.left}%`,
                                    top: `${link.top}%`,
                                    width: `${link.width}%`,
                                    height: `${link.height}%`,
                                }}
                                title={label}
                                aria-label={label}
                                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                            />
                        );
                    })}
                </div>
            )}
            {status === 'loading' && !renderedWidth && (
                <p className="pdf-message">loading cv…</p>
            )}
            {status === 'error' && (
                <p className="pdf-message">
                    Couldn&apos;t display the CV here.{' '}
                    <a href={url} target="_blank" rel="noopener noreferrer">Open the PDF instead</a>.
                </p>
            )}
        </div>
    );
};

export default PdfPage;
