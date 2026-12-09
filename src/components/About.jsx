/**
 * @file About.js
 * @description "About" section: a short intro, a dated timeline of how I got
 * here, and a skills grid where each skill links to the work that shows it
 * (a project page, a repo or an /infra case study), so nothing is just a
 * keyword to take on trust.
 * @author Tyler Bravin
 */

import React from 'react';
import { motion } from 'framer-motion';
import { FiArrowUpRight } from 'react-icons/fi';
import { PROJECT_PAGES } from '../lib/projects';
import './About.css';

const GH = 'https://github.com/tyler-bravin';
const STUDY_HUB = PROJECT_PAGES.studyHub;
const KSB = PROJECT_PAGES.ksb;
const WORDLE = `${GH}/Wordle-Clone`;

const TIMELINE = [
    {
        when: '2015–2019',
        what: 'Ran Minecraft servers as a teenager and got paid to write custom Java plugins for them.',
    },
    {
        when: '2019–2020',
        what: 'HNC Cyber Security & Digital Forensics at Forth Valley College, plus an IT internship there.',
    },
    {
        when: '2023–2024',
        what: 'HND Software Engineering with Cyber Security, which took me straight into third year at Stirling.',
    },
    {
        when: '2024–2026',
        what: 'BSc (Hons) Software Engineering with Cyber Security, University of Stirling: 2:1. Built a litter-recording app for Keep Scotland Beautiful on placement, and wrote a dissertation on evolutionary algorithms for wind farm layouts.',
        link: { href: KSB, label: 'the KSB app' },
    },
    {
        when: 'now',
        what: 'Building Study Hub, running the infrastructure my projects live on, and looking for a graduate software engineering role.',
        link: { href: '/infra', label: 'the infrastructure' },
    },
];

// Each skill points at where it's used. Ones without a public example stay
// plain text rather than claiming more than the site can show.
const SKILL_GROUPS = [
    {
        label: 'frontend',
        items: [
            ['React 19', STUDY_HUB],
            ['TypeScript', STUDY_HUB],
            ['React Native / Expo', KSB],
            ['Vite', `${GH}/Portfolio-Website`],
            ['Tailwind'],
        ],
    },
    {
        label: 'backend',
        items: [
            ['FastAPI', STUDY_HUB],
            ['Spring Boot', WORDLE],
            ['Java', PROJECT_PAGES.wordle],
            ['Python', `${GH}/Lambda-Discord-Bot`],
            ['Rust', PROJECT_PAGES.calagopus],
        ],
    },
    {
        label: 'data',
        items: [
            ['PostgreSQL', STUDY_HUB],
            ['Redis', STUDY_HUB],
            ['MariaDB', '/infra#game-servers'],
            ['Firebase', KSB],
        ],
    },
    {
        label: 'infra & ops',
        items: [
            ['Docker', '/infra#coolify'],
            ['Linux servers', '/infra#server-hardening'],
            ['Traefik', '/infra#coolify'],
            ['Coolify', '/infra#coolify'],
            ['Cloudflare', '/infra#coolify'],
            ['Tailscale', '/infra#homelab'],
            ['Railway', STUDY_HUB],
        ],
    },
    {
        label: 'security',
        items: [
            ['SSH + Fail2ban', '/infra#server-hardening'],
            ['JWT auth', STUDY_HUB],
            ['SPF / DKIM / DMARC', '/infra#stalwart'],
            ['Rate limiting + CSP', '/infra#app-security'],
        ],
    },
];

const isExternal = (href) => href.startsWith('http');

const SkillLink = ({ name, href }) => {
    if (!href) return <span className="skill-plain">{name}</span>;
    return (
        <a
            href={href}
            className="skill-link"
            {...(isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
            {name}
        </a>
    );
};

const About = () => {
    return (
        <motion.section
            className="about"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
        >
            <span className="section-eyebrow">{'// about'}</span>
            <h2 className="section-title">Background</h2>

            <div className="about-content">
                <div className="about-text">
                    <p>
                        I build things end to end: the app, the API behind it,
                        and the server it runs on. Off the clock I'm a Linux
                        tinkerer (Arch, Hyprland, the works), a PC builder and a
                        competitive gamer.
                    </p>

                    <ol className="about-timeline" aria-label="Timeline">
                        {TIMELINE.map((entry) => (
                            <li key={entry.when}>
                                <span className="timeline-when">{entry.when}</span>
                                <p className="timeline-what">
                                    {entry.what}
                                    {entry.link && (
                                        <>
                                            {' '}
                                            <a href={entry.link.href} className="timeline-link">
                                                See {entry.link.label}
                                                <FiArrowUpRight aria-hidden="true" />
                                            </a>
                                        </>
                                    )}
                                </p>
                            </li>
                        ))}
                    </ol>
                </div>

                <div className="about-side">
                    <p className="about-skills-hint">{'// each one links to where I used it'}</p>
                    <div className="about-skills">
                        {SKILL_GROUPS.map((group) => (
                            <div className="skill-group" key={group.label}>
                                <h3 className="skill-group-label">{group.label}</h3>
                                <ul>
                                    {group.items.map(([name, href]) => (
                                        <li key={name}>
                                            <SkillLink name={name} href={href} />
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </motion.section>
    );
};

export default About;
