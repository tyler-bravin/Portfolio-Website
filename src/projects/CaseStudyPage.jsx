/**
 * @file CaseStudyPage.jsx
 * @description /projects/<slug> — one featured project told in full. Which
 * project is read from <body data-project="...">, set in each page's HTML.
 * Same frame as /infra and /notes: shared header, page head, footer.
 * @author Tyler Bravin
 */

import React from 'react';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiArrowRight, FiExternalLink, FiGithub, FiLock } from 'react-icons/fi';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useDarkMode } from '../hooks/useDarkMode';
import { useFavicon } from '../hooks/useFavicon';
import { CASE_STUDIES, CASE_STUDY_ORDER } from './caseStudies';
import { PROJECT_PAGES } from '../lib/projects';
import WindfloChart from './WindfloChart';
import './CaseStudyPage.css';

const intro = (i) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, ease: 'easeOut', delay: 0.08 * i },
});
const reveal = {
    initial: { opacity: 0, y: 32 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-60px' },
    transition: { duration: 0.55, ease: 'easeOut' },
};

const CHARTS = { windflo: WindfloChart };

const Card = ({ card }) => (
    <article className="case-card">
        <a href={card.href} className="case-card-shot" target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">
            <img src={card.img} alt="" loading="lazy" decoding="async" />
        </a>
        <div className="case-card-body">
            <h3 className="case-card-title">
                <a href={card.href} target="_blank" rel="noopener noreferrer">
                    {card.title} <FiGithub aria-hidden="true" />
                </a>
            </h3>
            <p>{card.text}</p>
        </div>
    </article>
);

const Block = ({ block }) => {
    if (block.chart) {
        const Chart = CHARTS[block.chart];
        return <Chart />;
    }
    if (block.cards) {
        return (
            <div className="case-cards">
                {block.cards.map((c) => (
                    <Card card={c} key={c.title} />
                ))}
            </div>
        );
    }
    if (block.code) {
        return (
            <pre className="note-code">
                <code>{block.code}</code>
            </pre>
        );
    }
    if (block.list) {
        return (
            <ul className="note-list">
                {block.list.map((item) => (
                    <li key={item}>{item}</li>
                ))}
            </ul>
        );
    }
    return <p>{block.p}</p>;
};

const CaseStudyPage = ({ id }) => {
    const [theme, toggleTheme] = useDarkMode();
    useFavicon(theme);
    const cs = CASE_STUDIES[id];

    // The other case study, for the "next" link at the foot.
    const otherId = CASE_STUDY_ORDER[(CASE_STUDY_ORDER.indexOf(id) + 1) % CASE_STUDY_ORDER.length];
    const other = CASE_STUDIES[otherId];

    return (
        <div className="App">
            <Header theme={theme} toggleTheme={toggleTheme} page="projects" />
            <main>
                <article className="case">
                    <motion.span className="section-eyebrow" {...intro(0)}>{cs.eyebrow}</motion.span>
                    <motion.h1 className="section-title" {...intro(1)}>{cs.title}</motion.h1>
                    <motion.p className="case-lede" {...intro(2)}>{cs.lede}</motion.p>

                    <motion.dl className="case-facts" {...intro(3)}>
                        {cs.facts.map(([k, v]) => (
                            <div key={k}>
                                <dt>{k}</dt>
                                <dd>{v}</dd>
                            </div>
                        ))}
                    </motion.dl>

                    <motion.div className="case-links" {...intro(4)}>
                        {cs.links.map((l) => (
                            <a
                                key={l.href}
                                href={l.href}
                                className={`button ${l.icon === 'live' ? 'button-solid' : 'button-ghost'}`}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {l.icon === 'github' && <FiGithub aria-hidden="true" />}
                                {l.icon === 'live' && <FiExternalLink aria-hidden="true" />} {l.label}
                            </a>
                        ))}
                        {cs.private && (
                            <span className="case-private">
                                <FiLock aria-hidden="true" /> {cs.private}
                            </span>
                        )}
                    </motion.div>

                    {cs.shots && (
                    <motion.section className={`case-shots case-shots-${cs.shots.kind}`} aria-label="Screenshots" {...reveal}>
                        {cs.shots.items.map((s) => (
                            <figure key={s.src} className="case-shot">
                                <div className="case-shot-frame">
                                    {cs.shots.kind === 'browser' && (
                                        <div className="readout-titlebar" aria-hidden="true">
                                            <span className="readout-dot" />
                                            <span className="readout-dot" />
                                            <span className="readout-dot" />
                                        </div>
                                    )}
                                    <img src={s.src} alt={s.alt} loading="lazy" decoding="async" />
                                </div>
                                <figcaption>{s.caption}</figcaption>
                            </figure>
                        ))}
                    </motion.section>
                    )}
                    {cs.shotsNote && <p className="case-shots-note">{cs.shotsNote}</p>}

                    <ul className="case-stack" aria-label="Tech stack">
                        {cs.stack.map((t) => (
                            <li key={t}>{t}</li>
                        ))}
                    </ul>

                    {cs.sections.map((sec) => (
                        <motion.section className="case-section" key={sec.title} {...reveal}>
                            <h2 className="case-section-title">{sec.title}</h2>
                            <div className="note-body">
                                {sec.body.map((b, i) => (
                                    <Block block={b} key={i} />
                                ))}
                            </div>
                        </motion.section>
                    ))}
                </article>

                <nav className="page-next" aria-label="Where next">
                    <a href="/#projects" className="button button-ghost">
                        <FiArrowLeft aria-hidden="true" /> All projects
                    </a>
                    <a href={PROJECT_PAGES[otherId]} className="button button-solid">
                        {other.title} <FiArrowRight aria-hidden="true" />
                    </a>
                </nav>
            </main>
            <Footer />
        </div>
    );
};

export default CaseStudyPage;
