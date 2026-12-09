/**
 * @file InfraPage.jsx
 * @description /infra — the infrastructure case studies, incidents and
 * roadmap, moved off the home page (where they were half its length) onto a
 * page of their own. The home page keeps a short teaser that links here.
 * @author Tyler Bravin
 */

import React from 'react';
import { FiArrowLeft, FiMail } from 'react-icons/fi';
import Header from '../components/Header';
import Infrastructure from '../components/Infrastructure';
import Footer from '../components/Footer';
import { useDarkMode } from '../hooks/useDarkMode';
import { useFavicon } from '../hooks/useFavicon';
import { useHashScroll } from '../hooks/useHashScroll';

const InfraPage = () => {
    const [theme, toggleTheme] = useDarkMode();
    useFavicon(theme);
    // Home page tiles link straight to a case study (/infra#stalwart).
    useHashScroll();

    return (
        <div className="App">
            <Header theme={theme} toggleTheme={toggleTheme} page="infra" />
            <main>
                <Infrastructure />
                <nav className="page-next" aria-label="Where next">
                    <a href="/" className="button button-ghost">
                        <FiArrowLeft aria-hidden="true" /> cd ~
                    </a>
                    <a href="/#contact" className="button button-solid">
                        <FiMail aria-hidden="true" /> Get in touch
                    </a>
                </nav>
            </main>
            <Footer />
        </div>
    );
};

export default InfraPage;
