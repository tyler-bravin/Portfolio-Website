/**
 * @file useZoom.js
 * @description Zoom state for the CV viewer. "fit" sizes the page to the
 * content column; percentages are real sizes (100% = the page's actual size).
 * Zooming keeps the point you're looking at in place, whether it's the cursor
 * (Ctrl/⌘ + scroll, trackpad pinch), your fingers (touch pinch) or the middle
 * of the screen (buttons, Ctrl/⌘ + plus/minus/0).
 *
 * The page scrolls the window vertically; the viewer strip scrolls sideways
 * when the page is wider than the screen.
 * @author Tyler Bravin
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useDevicePixelRatio } from '../hooks/useDevicePixelRatio';

// PDF points are 1/72 inch; CSS pixels are 1/96 inch.
export const PX_PER_PT = 96 / 72;
export const ZOOM_PRESETS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];
export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 4;

const clamp = (z) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));

/**
 * @param {object} args
 * @param {React.RefObject<HTMLElement>} args.viewerRef The sideways-scrolling strip.
 * @param {React.RefObject<HTMLElement>} args.fitRef Element whose width "fit" matches.
 * @param {React.RefObject<HTMLElement>} args.sheetRef The page itself.
 * @param {{width: number, height: number}} args.pageSize Page size in PDF points.
 */
export const useZoom = ({ viewerRef, fitRef, sheetRef, pageSize }) => {
    const dpr = useDevicePixelRatio();
    const [mode, setMode] = useState('fit'); // fit | custom
    const [custom, setCustom] = useState(1);
    const [fitWidthPx, setFitWidthPx] = useState(0);

    useLayoutEffect(() => {
        const el = fitRef.current;
        const measure = () => setFitWidthPx(el.clientWidth);
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(el);
        return () => observer.disconnect();
    }, [fitRef]);

    const pageW = pageSize.width * PX_PER_PT;
    const pageH = pageSize.height * PX_PER_PT;
    const fitScale = fitWidthPx ? fitWidthPx / pageW : 1;
    const scale = clamp(mode === 'fit' ? fitScale : custom);

    // The latest requested zoom, ahead of React re-rendering, so a burst of
    // wheel events adds up instead of each starting from a stale value.
    const targetRef = useRef(scale);
    const anchorRef = useRef(null);

    // Remember where the focus point sits on the page, as a fraction of it.
    // fx/fy are viewport coordinates (the cursor, for pinch and ctrl+wheel).
    // Buttons and keys pass none: then it's the top edge of the visible part
    // of the page, centred sideways. So with the top of the page on screen
    // the window doesn't scroll at all (the page grows downwards, away from
    // the controls), and further down the line you were reading stays put.
    const captureAnchor = useCallback(
        (fx, fy) => {
            const sheet = sheetRef.current;
            if (!sheet) return;
            const r = sheet.getBoundingClientRect();
            if (fx == null) {
                const v = viewerRef.current.getBoundingClientRect();
                fx = v.left + v.width / 2;
                // Below the site's fixed header, which covers the top strip.
                const headerBottom = document.querySelector('.header')?.getBoundingClientRect().bottom ?? 0;
                fy = Math.max(r.top, headerBottom);
            }
            anchorRef.current = { fx, fy, px: (fx - r.left) / r.width, py: (fy - r.top) / r.height };
        },
        [sheetRef, viewerRef]
    );

    // After the page resizes, scroll so that point is back under the focus:
    // sideways inside the viewer, vertically on the window.
    useLayoutEffect(() => {
        targetRef.current = scale;
        const anchor = anchorRef.current;
        if (!anchor) return;
        anchorRef.current = null;
        const r = sheetRef.current.getBoundingClientRect();
        viewerRef.current.scrollLeft += r.left + anchor.px * r.width - anchor.fx;
        window.scrollBy(0, r.top + anchor.py * r.height - anchor.fy);
    }, [scale, sheetRef, viewerRef]);

    const zoomTo = useCallback(
        (next, fx, fy) => {
            const z = clamp(next);
            if (Math.abs(z - targetRef.current) < 1e-4) return;
            targetRef.current = z;
            captureAnchor(fx, fy);
            setCustom(z);
            setMode('custom');
        },
        [captureAnchor]
    );

    const fit = useCallback(() => {
        captureAnchor();
        setMode('fit');
    }, [captureAnchor]);

    // Steps run through the presets with "fit" slotted in where it falls.
    const steps = useCallback(
        () => [...ZOOM_PRESETS, fitScale].sort((a, b) => a - b),
        [fitScale]
    );

    const stepTo = useCallback(
        (z) => (Math.abs(z - fitScale) < 1e-3 ? fit() : zoomTo(z)),
        [fit, fitScale, zoomTo]
    );

    const zoomIn = useCallback(() => {
        const next = steps().find((p) => p > targetRef.current + 1e-3);
        stepTo(next ?? MAX_ZOOM);
    }, [steps, stepTo]);

    const zoomOut = useCallback(() => {
        const next = steps().reverse().find((p) => p < targetRef.current - 1e-3);
        stepTo(next ?? MIN_ZOOM);
    }, [steps, stepTo]);

    // Ctrl/⌘ + scroll, and trackpad pinch (which browsers send as ctrl+wheel),
    // zoom the page instead of the whole site.
    useEffect(() => {
        const viewer = viewerRef.current;
        const onWheel = (e) => {
            if (!e.ctrlKey && !e.metaKey) return;
            e.preventDefault();
            const step = e.deltaMode === 1 ? 0.05 : 0.0025; // lines vs pixels
            zoomTo(targetRef.current * Math.exp(-e.deltaY * step), e.clientX, e.clientY);
        };
        // Safari reports trackpad pinch as gesture events instead.
        let gestureStart = 1;
        const onGestureStart = (e) => {
            e.preventDefault();
            gestureStart = targetRef.current;
        };
        const onGestureChange = (e) => {
            e.preventDefault();
            zoomTo(gestureStart * e.scale, e.clientX, e.clientY);
        };
        viewer.addEventListener('wheel', onWheel, { passive: false });
        viewer.addEventListener('gesturestart', onGestureStart);
        viewer.addEventListener('gesturechange', onGestureChange);
        return () => {
            viewer.removeEventListener('wheel', onWheel);
            viewer.removeEventListener('gesturestart', onGestureStart);
            viewer.removeEventListener('gesturechange', onGestureChange);
        };
    }, [viewerRef, zoomTo]);

    // Two-finger pinch on touch screens. The viewer has touch-action:
    // pan-x pan-y, so the browser still scrolls with one finger but leaves
    // pinching to us (instead of zooming the whole page, header included).
    useEffect(() => {
        const viewer = viewerRef.current;
        const touches = new Map();
        let pinch = null;
        const points = () => [...touches.values()];
        const onDown = (e) => {
            if (e.pointerType !== 'touch') return;
            touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (touches.size === 2) {
                const [a, b] = points();
                pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y), scale: targetRef.current };
            }
        };
        const onMove = (e) => {
            if (!touches.has(e.pointerId)) return;
            touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (pinch && touches.size === 2) {
                const [a, b] = points();
                const dist = Math.hypot(a.x - b.x, a.y - b.y);
                zoomTo(pinch.scale * (dist / pinch.dist), (a.x + b.x) / 2, (a.y + b.y) / 2);
            }
        };
        const onUp = (e) => {
            touches.delete(e.pointerId);
            if (touches.size < 2) pinch = null;
        };
        viewer.addEventListener('pointerdown', onDown);
        viewer.addEventListener('pointermove', onMove);
        viewer.addEventListener('pointerup', onUp);
        viewer.addEventListener('pointercancel', onUp);
        return () => {
            viewer.removeEventListener('pointerdown', onDown);
            viewer.removeEventListener('pointermove', onMove);
            viewer.removeEventListener('pointerup', onUp);
            viewer.removeEventListener('pointercancel', onUp);
        };
    }, [viewerRef, zoomTo]);

    // Ctrl/⌘ + plus / minus / 0, as in any PDF viewer. This page is the
    // viewer, so these zoom the CV rather than the browser.
    useEffect(() => {
        const onKey = (e) => {
            if (!e.ctrlKey && !e.metaKey) return;
            if (e.key === '=' || e.key === '+') zoomIn();
            else if (e.key === '-') zoomOut();
            else if (e.key === '0') fit();
            else return;
            e.preventDefault();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [zoomIn, zoomOut, fit]);

    const sheetWidth = Math.round(pageW * scale * dpr) / dpr;

    return {
        scale,
        isFit: mode === 'fit',
        fit,
        zoomIn,
        zoomOut,
        // Whole screen pixels, so the canvas (drawn at the same size) is never
        // stretched by a fraction of a pixel. The height comes from the
        // rounded width, exactly as PdfPage sizes the canvas, so the two
        // always agree.
        sheetWidth,
        sheetHeight: Math.round(sheetWidth * (pageH / pageW) * dpr) / dpr,
        canZoomIn: scale < MAX_ZOOM - 1e-3,
        canZoomOut: scale > MIN_ZOOM + 1e-3,
    };
};
