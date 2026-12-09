/**
 * @file App.js
 * @description Root component. Manages theme state and page structure.
 * @author Tyler Bravin
 */

import React from 'react';
import './App.css';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import InfraTeaser from './components/InfraTeaser';
import Experience from './components/Experience';
import Contact from './components/Contact';
import Footer from './components/Footer';
import { useDarkMode } from './hooks/useDarkMode';
import { useFavicon } from './hooks/useFavicon';
import { useHashScroll } from './hooks/useHashScroll';

function App() {
    const [theme, toggleTheme] = useDarkMode();

    useFavicon(theme);
    // Links from other pages land on a section (/#contact from /infra).
    useHashScroll();

    return (
        <div className="App">
            <Header theme={theme} toggleTheme={toggleTheme} />
            <main>
                <div id="hero"><Hero /></div>
                <div id="about"><About /></div>
                <div id="projects"><Projects /></div>
                <div id="experience"><Experience /></div>
                <div id="infrastructure"><InfraTeaser /></div>
                <div id="contact"><Contact /></div>
            </main>
            <Footer />
        </div>
    );
}

export default App;
