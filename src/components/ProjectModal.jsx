/**
 * @file ProjectModal.js
 * @description This file contains the ProjectModal component, which displays
 * detailed information about a GitHub repository. It fetches and renders
 * the repository's README file as an HTML document, correcting image paths
 * as needed. The modal is animated using Framer Motion.
 * @author Tyler Bravin
 * @date 2025-08-28
 */

// --- Imports ---
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion'; // For modal animations
import { FiX, FiGithub } from 'react-icons/fi'; // Feather Icons for close and GitHub buttons
import './ProjectModal.css'; // Component-specific styles
import { githubFetch } from '../lib/github';


/**
 * The ProjectModal component fetches and displays the README content from a
 * specified GitHub repository within a modal window.
 *
 * @param {object} props The component's props.
 * @param {object} props.repo The GitHub repository object to display.
 * @param {Function} props.onClose The function to call when the modal should close.
 * @returns {JSX.Element | null} The rendered modal or null if no repository is provided.
 */
const ProjectModal = ({ repo, onClose }) => {
    // State to store the fetched README content as HTML.
    const [readmeHtml, setReadmeHtml] = useState('');
    // State to track the loading status of the README file.
    const [loading, setLoading] = useState(true);
    // A native <dialog>: the browser handles Escape, traps focus, and returns
    // it to the card afterwards. So close it with close(), never onClose directly.
    const dialogRef = useRef(null);
    const close = () => dialogRef.current.close();

    useEffect(() => {
        if (repo) dialogRef.current.showModal();
    }, [repo]);

    // Effect to fetch the README file whenever the `repo` prop changes.
    useEffect(() => {
        if (!repo) return;

        const fetchReadme = async () => {
            try {
                setLoading(true);

                // Fetch the README from the GitHub API, requesting it in HTML format.
                // Throws on a non-2xx response, so a rate-limit error page
                // lands in the catch below instead of being rendered as a README.
                const html = await githubFetch(
                    `https://api.github.com/repos/${repo.owner.login}/${repo.name}/readme`,
                    { asHtml: true },
                );

                // Parse with DOMParser so relative image paths aren't fetched
                // before we've had a chance to correct them.
                const doc = new DOMParser().parseFromString(html, 'text/html');
                const images = Array.from(doc.querySelectorAll('img'));

                // Loop through all image elements to correct their `src` attributes.
                images.forEach((img) => {
                    const src = img.getAttribute('src');
                    // If the source is a relative path, construct the absolute raw URL.
                    if (!src.startsWith('http')) {
                        const defaultBranch = repo.default_branch || 'main';
                        const correctedSrc = `https://raw.githubusercontent.com/${repo.owner.login}/${repo.name}/${defaultBranch}/${src.replace(/^\.?\//, '')}`;
                        img.setAttribute('src', correctedSrc);
                    }
                });

                // Relative links (./LICENSE) belong to the repo, not this site.
                doc.querySelectorAll('a[href]').forEach((link) => {
                    const href = link.getAttribute('href');
                    if (/^([a-z][a-z\d+.-]*:|\/\/|#)/i.test(href)) return;
                    const defaultBranch = repo.default_branch || 'main';
                    link.setAttribute('href', `${repo.html_url}/blob/${defaultBranch}/${href.replace(/^\.?\//, '')}`);
                });

                // Set the corrected HTML to the state.
                setReadmeHtml(doc.body.innerHTML);
            } catch (err) {
                console.error(err);
                setReadmeHtml('<p>Could not load README for this project.</p>');
            } finally {
                // Set loading to false once the fetch is complete (or an error occurs).
                setLoading(false);
            }
        };

        fetchReadme();
    }, [repo]); // The effect re-runs when the `repo` object changes.

    // If no repository is provided, the component renders nothing.
    if (!repo) return null;

    return (
        <motion.dialog
            ref={dialogRef}
            className="modal-backdrop"
            aria-labelledby="project-modal-title"
            onClose={onClose}
            onClick={(e) => e.target === e.currentTarget && close()} // A click outside the content.
            initial={{ opacity: 0 }} // Starts transparent
            animate={{ opacity: 1 }} // Fades in
        >
            <motion.div
                className="modal-content"
                initial={{ y: '-100vh' }} // Starts off-screen above
                animate={{ y: 0 }} // Slides in from the top
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            >
                {/* The close button at the top-right of the modal. */}
                <button className="close-button" onClick={close} aria-label="Close">
                    <FiX />
                </button>
                {/* Project title and description, sourced from the `repo` prop. */}
                <h2 id="project-modal-title">{repo.name}</h2>
                <p className="modal-description">{repo.description}</p>
                {/* Link to the GitHub repository. */}
                <a
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="github-link-button"
                >
                    <FiGithub /> View on GitHub
                </a>
                <hr />
                {/* Container for the README content. */}
                <div className="readme-content">
                    {/* Conditional rendering: show loading message or the fetched content. */}
                    {loading ? (
                        <p>Loading README...</p>
                    ) : (
                        // `dangerouslySetInnerHTML` is used to render the raw HTML from the GitHub API.
                        <div dangerouslySetInnerHTML={{ __html: readmeHtml }} />
                    )}
                </div>
                {/* A footer for additional buttons. */}
                <div className="modal-footer">
                    <button className="close-button-bottom" onClick={close}>
                        Close
                    </button>
                </div>
            </motion.div>
        </motion.dialog>
    );
};

// Exports the component for use elsewhere.
export default ProjectModal;