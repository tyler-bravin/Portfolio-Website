/**
 * @file useDevicePixelRatio.js
 * @description The screen's device pixel ratio, kept current: it changes with
 * browser zoom and when the window moves to a monitor with other scaling.
 * @author Tyler Bravin
 */

import { useEffect, useState } from 'react';

const current = () => window.devicePixelRatio || 1;

export const useDevicePixelRatio = () => {
    const [dpr, setDpr] = useState(current);

    useEffect(() => {
        // A resolution query only matches the ratio it was made for, so it
        // fires once on change; re-arm it for the new ratio each time.
        let query;
        const onChange = () => {
            setDpr(current());
            arm();
        };
        const arm = () => {
            query?.removeEventListener('change', onChange);
            query = window.matchMedia(`(resolution: ${current()}dppx)`);
            query.addEventListener('change', onChange);
        };
        arm();
        return () => query?.removeEventListener('change', onChange);
    }, []);

    return dpr;
};
