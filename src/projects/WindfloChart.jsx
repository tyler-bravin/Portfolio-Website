/**
 * @file WindfloChart.jsx
 * @description Strip plot of the dissertation's final results: for each method,
 * how far each of its ten runs (seeds 42–51) finished from the best layout any
 * run found. Data is the final best fitness from the project's own CSVs
 * (results_summary.csv and ga_<STRATEGY>_seed<N>.csv), minus the best value
 * 0.020796483037971575, in billionths (×10⁻⁹).
 *
 * Every run sits on its row's line; dots are translucent so runs that land in
 * the same place build up instead of stacking. A faint bar spans each method's
 * range with a tick at the median, and the right column counts how many runs
 * found the best layout outright. The exact numbers are in the table below.
 * @author Tyler Bravin
 */

import React from 'react';
import './WindfloChart.css';

// Sorted best to worst by median.
const ROWS = [
    { name: 'Differential evolution', runs: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
    { name: 'GA, uniform reset', runs: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
    { name: 'GA, adaptive Gaussian', runs: [14.53, 3.58, 0, 0, 3.33, 0, 2.69, 7.68, 0, 2.54] },
    { name: 'GA, Gaussian', runs: [14.53, 0, 0, 7.85, 3.76, 16.74, 7.44, 0, 0, 2.48] },
    { name: 'Random search', runs: [6.78, 9.77, 5.48, 10.47, 4.76, 9.67, 10.56, 13.07, 0, 7.83] },
    { name: 'GA, repulsion', runs: [13.54, 0, 36.34, 5.17, 7.98, 12.16, 4.01, 10.89, 0, 13.39] },
];
const SEEDS = Array.from({ length: 10 }, (_, i) => 42 + i);
const MAX = 40;
const TICKS = [0, 10, 20, 30, 40];

/** Position along the strip, as a percentage (a little inset so edge dots fit). */
const pct = (v) => 2 + (v / MAX) * 96;
const median = (vs) => {
    const s = [...vs].sort((a, b) => a - b);
    return (s[4] + s[5]) / 2;
};

const WindfloChart = () => (
    <figure className="wchart">
        <figcaption className="wchart-title">
            How far each run finished from the best layout found
            <span className="wchart-sub">
                Ten runs per method (seeds 42–51). Distance is in billionths of the energy-cost score; lower is better.
            </span>
        </figcaption>

        <div
            className="wchart-plot"
            role="img"
            aria-label="Differential evolution and uniform reset found the best layout on all 10 runs. Adaptive Gaussian and Gaussian on 4 of 10, with medians of 2.6 and 3.1 billionths. Repulsion on 2 of 10, median 9.4, worst 36. Random search on 1 of 10, median 8.8."
        >
            <div className="wchart-row wchart-head" aria-hidden="true">
                <span />
                <span />
                <span className="wchart-hit-head">found best</span>
            </div>

            {ROWS.map((row) => {
                const lo = Math.min(...row.runs);
                const hi = Math.max(...row.runs);
                const m = median(row.runs);
                const hits = row.runs.filter((v) => v === 0).length;
                return (
                    <div className="wchart-row" key={row.name}>
                        <span className="wchart-label">{row.name}</span>
                        <div className="wchart-strip">
                            {TICKS.map((t) => (
                                <span key={t} className="wchart-grid" style={{ left: `${pct(t)}%` }} />
                            ))}
                            {hi > lo && (
                                <span
                                    className="wchart-range"
                                    style={{ left: `${pct(lo)}%`, width: `${pct(hi) - pct(lo)}%` }}
                                />
                            )}
                            {row.runs.map((v, i) => (
                                <span
                                    key={i}
                                    className="wchart-dot"
                                    style={{ left: `${pct(v)}%` }}
                                    title={`${row.name}, seed ${SEEDS[i]}: ${v.toFixed(2)}`}
                                />
                            ))}
                            {hi > lo && (
                                <span
                                    className="wchart-median"
                                    style={{ left: `${pct(m)}%` }}
                                    title={`${row.name}: median ${m.toFixed(2)}`}
                                />
                            )}
                        </div>
                        <span className={`wchart-hit${hits === 10 ? ' wchart-hit-all' : ''}`}>{hits}/10</span>
                    </div>
                );
            })}

            <div className="wchart-row wchart-axis" aria-hidden="true">
                <span />
                <div className="wchart-ticks">
                    {TICKS.map((t) => (
                        <span key={t} style={{ left: `${pct(t)}%` }}>{t}</span>
                    ))}
                </div>
                <span />
            </div>
        </div>

        <p className="wchart-key">
            <span className="wchart-key-item">
                <span className="wchart-key-dot" aria-hidden="true" /> one run (overlapping runs look brighter)
            </span>
            <span className="wchart-key-item">
                <span className="wchart-key-line" aria-hidden="true" /> median
            </span>
        </p>

        <details className="wchart-table">
            <summary>Show the numbers</summary>
            <div className="wchart-table-scroll">
                <table>
                    <thead>
                        <tr>
                            <th scope="col">Method</th>
                            {SEEDS.map((s) => (
                                <th scope="col" key={s}>{s}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {ROWS.map((row) => (
                            <tr key={row.name}>
                                <th scope="row">{row.name}</th>
                                {row.runs.map((v, i) => (
                                    <td key={i}>{v.toFixed(2)}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </details>
    </figure>
);

export default WindfloChart;
