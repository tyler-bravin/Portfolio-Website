/**
 * @file Header.js
 * @description Slim, fixed status-bar navigation. Mono shell-prompt logo on the
 * left, section nav + socials + theme toggle on the right. Collapses to a
 * full-width dropdown menu on mobile.
 *
 * The one header for every page (home, /infra, /notes, /cv). On the home page the nav
 * scrolls to sections; elsewhere it links back to them (/#about). "infra" and
 * "cv" (and "notes") are pages of their own, so they're always links. The prompt in the logo
 * shows where you are (~/infra$), and on other pages it leads home.
 * @author Tyler Bravin
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiMenu, FiX, FiGithub, FiLinkedin, FiArrowLeft } from 'react-icons/fi';
import ThemeSwitcher from './ThemeSwitcher';
import './Header.css';

const NAV_ITEMS = [
    { id: 'about', label: 'about' },
    { id: 'projects', label: 'projects' },
    { id: 'experience', label: 'experience' },
    { id: 'infrastructure', label: 'infra', page: 'infra' },
    { id: 'notes', label: 'notes', page: 'notes' },
    { id: 'cv', label: 'cv', page: 'cv' },
    { id: 'contact', label: 'contact' },
];

// The working directory the logo's prompt shows on each page.
const PATHS = { home: '~', infra: '~/infra', notes: '~/notes', cv: '~/cv', projects: '~/projects' };

/**
 * Where a nav item points from the given page: null means "scroll to the
 * section on this page".
 */
const hrefFor = (item, page) => {
    if (item.page) return `/${item.page}`;
    return page === 'home' ? null : `/#${item.id}`;
};

/**
 * @param {object} props
 * @param {string} props.theme
 * @param {Function} props.toggleTheme
 * @param {'home' | 'infra' | 'notes' | 'cv'} [props.page] Which page the header is on.
 */
const Header = ({ theme, toggleTheme, page = 'home' }) => {
    const [isOpen, setIsOpen] = useState(false);
    // On a page of its own, that page's nav item is always the active one.
    const [activeSection, setActiveSection] = useState(
        // A case study lights up the projects item it belongs to.
        (page === 'projects' ? 'projects' : NAV_ITEMS.find((i) => i.page === page)?.id) ?? ''
    );

    // Scrollspy: the active section is the one under a line 40% down the
    // window, worked out from positions on every scroll frame. (Watching
    // sections cross a thin band missed them on fast scrolls and could report
    // them out of order, leaving the wrong item lit.) At the very bottom the
    // last section wins, since a short one never reaches the line.
    useEffect(() => {
        if (page !== 'home') return undefined;
        // Home page sections, in page order. Page-only items (notes, cv) have
        // no section; infra has its teaser section on the home page.
        const ids = ['hero', ...NAV_ITEMS.filter((i) => !i.page || i.id === 'infrastructure').map((i) => i.id)];
        let frame = 0;
        const update = () => {
            frame = 0;
            const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);
            if (!sections.length) return;
            const root = document.documentElement;
            const atBottom = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
            const line = window.innerHeight * 0.4;
            let current = sections[0];
            for (const el of sections) {
                if (el.getBoundingClientRect().top <= line) current = el;
            }
            if (atBottom) current = sections[sections.length - 1];
            setActiveSection(current.id);
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [page]);

    const scrollTo = (id) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        setIsOpen(false);
    };

    const renderItem = (item, className) => {
        const href = hrefFor(item, page);
        const isCurrent = item.page && item.page === page;
        if (href) {
            return (
                <a href={href} className={className} aria-current={isCurrent ? 'page' : undefined}>
                    {item.label}
                </a>
            );
        }
        return (
            <button className={className} onClick={() => scrollTo(item.id)}>
                {item.label}
            </button>
        );
    };

    const prompt = `tyler@bravin:${PATHS[page]}$`;
    const logo = (
        <>
            {page !== 'home' && <FiArrowLeft className="logo-back" aria-hidden="true" />}
            <span className="logo-user">tyler</span>
            <span className="logo-at">@</span>
            <span className="logo-host">bravin</span>
            <span className="logo-path">:{PATHS[page]}$</span>
        </>
    );

    return (
        <motion.header
            className="header"
            initial={{ y: -70 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
        >
            {/* Labels start with the visible text, so voice control ("click
                tyler at bravin") matches them. */}
            {page === 'home' ? (
                <button className="logo" onClick={() => scrollTo('hero')} aria-label={`${prompt}, back to top`}>
                    {logo}
                </button>
            ) : (
                <a className="logo" href="/" aria-label={`${prompt}, back to the home page`}>
                    {logo}
                </a>
            )}

            <div className="header-right-desktop">
                <nav aria-label="Primary">
                    <ul>
                        {NAV_ITEMS.map((item) => (
                            <li key={item.id}>
                                {renderItem(item, activeSection === item.id ? 'nav-active' : '')}
                            </li>
                        ))}
                    </ul>
                </nav>
                <div className="header-divider" aria-hidden="true" />
                <div className="header-socials">
                    <a href="https://github.com/tyler-bravin" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                        <FiGithub />
                    </a>
                    <a href="https://www.linkedin.com/in/tyler-bravin-2780ab201/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                        <FiLinkedin />
                    </a>
                </div>
                <ThemeSwitcher theme={theme} toggleTheme={toggleTheme} />
            </div>

            <button
                className="hamburger"
                onClick={() => setIsOpen(!isOpen)}
                aria-label={isOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={isOpen}
            >
                {isOpen ? <FiX /> : <FiMenu />}
            </button>

            <div className={`mobile-menu ${isOpen ? 'open' : ''}`}>
                <nav aria-label="Mobile">
                    <ul>
                        {NAV_ITEMS.map((item) => (
                            <li key={item.id}>
                                {renderItem(item, '')}
                            </li>
                        ))}
                    </ul>
                </nav>
                <div className="mobile-menu-footer">
                    <div className="header-socials">
                        <a href="https://github.com/tyler-bravin" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                            <FiGithub />
                        </a>
                        <a href="https://www.linkedin.com/in/tyler-bravin-2780ab201/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                            <FiLinkedin />
                        </a>
                    </div>
                    <ThemeSwitcher theme={theme} toggleTheme={toggleTheme} />
                </div>
            </div>
        </motion.header>
    );
};

export default Header;
