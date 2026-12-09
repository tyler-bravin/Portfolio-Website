/**
 * @file Contact.js
 * @description Final call-to-action section.
 * @author Tyler Bravin
 */

import React from 'react';
import { motion } from 'framer-motion';
import { FiFileText, FiGithub, FiLinkedin, FiMail } from 'react-icons/fi';
import './Contact.css';

const Contact = () => {
    return (
        <motion.section
            className="contact"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
        >
            <span className="section-eyebrow">{'// contact'}</span>
            <h2 className="contact-heading">Get in touch</h2>
            <p className="contact-copy">
                I'm looking for a graduate software engineering role and I'm
                always up for talking about interesting projects. My inbox is
                open — whether it's an opportunity, a question, or just to say
                hello.
            </p>
            <div className="contact-actions">
                <a href="mailto:tylerbravin02@gmail.com" className="button button-solid">
                    <FiMail aria-hidden="true" /> tylerbravin02@gmail.com
                </a>
                <a href="/cv" className="button button-ghost">
                    <FiFileText aria-hidden="true" /> CV
                </a>
                <a
                    href="https://www.linkedin.com/in/tyler-bravin-2780ab201/"
                    className="button button-ghost"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <FiLinkedin aria-hidden="true" /> LinkedIn
                </a>
                <a
                    href="https://github.com/tyler-bravin"
                    className="button button-ghost"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <FiGithub aria-hidden="true" /> GitHub
                </a>
            </div>
        </motion.section>
    );
};

export default Contact;
