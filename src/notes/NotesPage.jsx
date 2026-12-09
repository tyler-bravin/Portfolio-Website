/**
 * @file NotesPage.jsx
 * @description /notes — full write-ups of things that broke and how they got
 * fixed. An index up top, then every post in full, each linkable by id
 * (/notes#pi-flapping). The /infra incident summaries link here.
 * @author Tyler Bravin
 */

import React from 'react';
import { motion } from 'framer-motion';
import { FiArrowDown, FiArrowLeft, FiMail } from 'react-icons/fi';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useDarkMode } from '../hooks/useDarkMode';
import { useFavicon } from '../hooks/useFavicon';
import { useHashScroll } from '../hooks/useHashScroll';
import { POSTS, POSTS_BY_ID } from './posts';
import './NotesPage.css';

// Same motion language as /infra: the head eases in, the rest rises in on scroll.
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

const Block = ({ block }) => {
    if (block.h) return <h3 className="note-subheading">{block.h}</h3>;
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
    const next = block.next && POSTS_BY_ID[block.next];
    return (
        <p>
            {block.p}
            {next && (
                <>
                    {' '}
                    <a href={`#${next.id}`} className="note-inline-link">
                        Read: {next.title} <FiArrowDown aria-hidden="true" />
                    </a>
                </>
            )}
        </p>
    );
};

const NotesPage = () => {
    const [theme, toggleTheme] = useDarkMode();
    useFavicon(theme);
    // /infra links straight to a post (/notes#smtp-block).
    useHashScroll();

    return (
        <div className="App">
            <Header theme={theme} toggleTheme={toggleTheme} page="notes" />
            <main>
                <section className="notes">
                    <motion.span className="section-eyebrow" {...intro(0)}>{'// notes'}</motion.span>
                    <motion.h1 className="section-title" {...intro(1)}>What broke, and what fixed it</motion.h1>
                    <motion.p className="notes-intro" {...intro(2)}>
                        Things that went wrong in the infrastructure I run, written
                        up properly: what I saw, what I ruled out, what it actually
                        was, and what I changed so it doesn’t happen again.
                    </motion.p>

                    <motion.ol className="notes-index" aria-label="All notes" {...intro(3)}>
                        {POSTS.map((post, i) => (
                            <li key={post.id}>
                                <a href={`#${post.id}`} className="notes-index-link">
                                    <span className="notes-index-num">{String(i + 1).padStart(2, '0')}</span>
                                    <span className="notes-index-text">
                                        <span className="notes-index-title">{post.title}</span>
                                        <span className="notes-index-summary">{post.summary}</span>
                                    </span>
                                </a>
                            </li>
                        ))}
                    </motion.ol>

                    {POSTS.map((post) => (
                        <motion.article className="note" id={post.id} key={post.id} {...reveal}>
                            <header className="note-head">
                                <h2 className="note-title">{post.title}</h2>
                                <ul className="note-tags" aria-label="Tags">
                                    {post.tags.map((tag) => (
                                        <li key={tag}>{tag}</li>
                                    ))}
                                </ul>
                            </header>
                            <div className="note-body">
                                {post.body.map((block, i) => (
                                    <Block block={block} key={i} />
                                ))}
                            </div>
                        </motion.article>
                    ))}
                </section>

                <nav className="page-next" aria-label="Where next">
                    <a href="/infra" className="button button-ghost">
                        <FiArrowLeft aria-hidden="true" /> cd ~/infra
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

export default NotesPage;
