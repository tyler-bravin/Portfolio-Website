/**
 * @file InfraTeaser.jsx
 * @description Home page stand-in for the infrastructure section, which lives
 * on /infra. One tile per case study with its headline stat, each linking
 * straight to that case study. Built from the same data as the full page, so
 * the numbers can't drift apart.
 * @author Tyler Bravin
 */

import React from 'react';
import { motion } from 'framer-motion';
import { FiArrowRight } from 'react-icons/fi';
import { CASE_STUDIES } from './Infrastructure';
import './InfraTeaser.css';

const InfraTeaser = () => (
    <motion.section
        className="infra-teaser"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
    >
        <span className="section-eyebrow">{'// infrastructure'}</span>
        <h2 className="section-title">The stack behind the projects</h2>
        <p className="infra-teaser-intro">
            I also run the infrastructure my projects live on: a VPS and a
            Raspberry Pi with a deployment platform, game servers, transactional
            email and monitoring, all managed and secured end to end.
        </p>

        <ul className="infra-teaser-grid">
            {CASE_STUDIES.map((cs) => (
                <li key={cs.id}>
                    <a className="infra-teaser-tile" href={`/infra#${cs.id}`}>
                        <span className="infra-teaser-index">{cs.index}</span>
                        <span className="infra-teaser-title">{cs.title}</span>
                        <span className="infra-teaser-stat">
                            <span className="infra-teaser-value">{cs.stat.value}</span>
                            <span className="infra-teaser-label">{cs.stat.label}</span>
                        </span>
                    </a>
                </li>
            ))}
        </ul>

        <div className="infra-teaser-footer">
            <p>Six case studies, four incident write-ups and what&apos;s next.</p>
            <div className="infra-teaser-actions">
                <a className="button button-ghost" href="/notes">
                    Read the incident write-ups
                </a>
                <a className="button button-solid" href="/infra">
                    Explore the infrastructure <FiArrowRight aria-hidden="true" />
                </a>
            </div>
        </div>
    </motion.section>
);

export default InfraTeaser;
