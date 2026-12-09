/**
 * @file Infrastructure.jsx
 * @description Infrastructure case studies — the self-hosted stack behind the
 * projects. Same problem → built → result shape as the featured system notes,
 * in chronological order. The main content of /infra; the home page shows
 * InfraTeaser instead.
 * @author Tyler Bravin
 */

import React, { useId, useState } from 'react';
import { motion } from 'framer-motion';
import { FiArrowRight } from 'react-icons/fi';
import InfraTopology from './InfraTopology';
import './Infrastructure.css';

// Exported for the home page teaser (InfraTeaser), which links to each one.
export const CASE_STUDIES = [
    {
        id: 'game-servers',
        index: '01',
        title: 'Game Server Hosting',
        subtitle: 'Pterodactyl → Calagopus',
        stack: ['Calagopus', 'Rust', 'TypeScript', 'MariaDB', 'Cloudflare Turnstile', 'Docker'],
        stat: { value: '6', label: 'open-source panel extensions' },
        more: { href: '/projects/calagopus-extensions', label: 'Read about the extensions' },
        problem:
            "Game servers ran off whoever's PC had the files, so they were only up when that machine was on. We wanted servers available 24/7, independent of anyone's personal machine.",
        built:
            'Set up Pterodactyl Panel as a dedicated game server management layer, with each server in its own isolated container behind a web control panel instead of raw shell access. Later migrated the whole setup to Calagopus, a Rust-based panel, deployed through Coolify: users, servers and game databases imported from the old panel, Calagopus Wings on the node, Cloudflare Turnstile on the login and 2FA required for admins. Also wrote six open-source panel extensions in Rust and TypeScript, from setup emails the admin form never sent to a node capacity page comparing allocated limits against live usage.',
        results: [
            "Servers running 24/7 on dedicated infrastructure, independent of any one person's PC",
            'Self-service panel: users spin up, configure and monitor their own servers, each with its own automatic subdomain',
            'Instances isolated with per-server CPU/RAM limits, and a capacity view that shows at a glance when a node is overcommitted',
        ],
    },
    {
        id: 'coolify',
        index: '02',
        title: 'Production Deployment Platform',
        subtitle: 'Coolify + Traefik + Cloudflare',
        stack: ['Coolify v4', 'Traefik', "Let's Encrypt", 'Cloudflare DNS', 'PostgreSQL', 'Redis', 'Ubuntu 22.04'],
        stat: { value: '2', label: 'domains, one wildcard cert' },
        problem:
            "I'd been repurposing the game panel to host my websites too, since it could run Docker containers. It worked, but meant hand-written nginx configs, manual certbot renewals, and no separation between game hosting and production web apps.",
        built:
            'Moved web hosting onto a dedicated stack: Coolify v4 with Traefik as the reverse proxy, which obtains a wildcard Let’s Encrypt certificate via the DNS-01 challenge using Cloudflare’s DNS API — one auto-renewing cert across every subdomain on two domains. Study Hub’s React frontend and FastAPI backend run on it for testing, each with Coolify-managed PostgreSQL and Redis, alongside this site, Wordle, my Discord bot, the game panel, the mail server, and portfolio sites built for friends.',
        results: [
            'Web apps, the game panel and the mail server all deployed, routed and updated from one place',
            'Zero-touch SSL across all domains and subdomains',
            'New services go from a Git push to a live, routed, HTTPS-secured URL instead of a manual nginx + certbot cycle',
        ],
    },
    {
        id: 'stalwart',
        index: '03',
        title: 'Self-Hosted Transactional Email',
        subtitle: 'Stalwart + a Postfix relay on a Raspberry Pi',
        stack: ['Stalwart', 'Postfix', 'Raspberry Pi', 'Tailscale', 'Brevo', 'SPF / DKIM / DMARC'],
        stat: { value: '9.5 / 10', label: 'mail-tester.com deliverability' },
        problem:
            'Study Hub, the game panel, and Coolify all needed to send transactional and system email — verification, notifications, alerts — without relying on a paid email API and its recurring costs and limits. Then it turned out the VPS provider blocks every outbound SMTP port.',
        built:
            'Deployed Stalwart on the VPS on its own subdomain, routed through the existing Traefik setup, with TLS on the mail ports and the certificate file permissions it needs. To get around the SMTP block, a routing rule sends mail for outside domains over Tailscale to a Postfix relay on my Raspberry Pi, which only accepts mail from the VPS and from my own domain and hands it to Brevo’s free SMTP relay. SPF, DKIM and DMARC records cover the whole path so mail lands in inboxes rather than spam.',
        results: [
            'One mail server backs system email for three separate services, despite the provider’s SMTP block and without a paid email API',
            'The relay is only reachable over the private network, so it can’t be abused as an open relay',
            'Documented a maintenance gotcha — cert renewal resets key file permissions — and mitigated it with a scheduled fix rather than leaving a silent failure mode',
        ],
    },
    {
        id: 'homelab',
        index: '04',
        title: 'Raspberry Pi Home Server',
        subtitle: 'Monitoring, storage, DNS filtering',
        stack: ['Raspberry Pi OS', 'Docker', 'Pi-hole', 'Nextcloud', 'Uptime Kuma', 'Beszel', 'Tailscale'],
        stat: { value: '5', label: 'services on the Pi' },
        problem:
            'I wanted monitoring that doesn’t run on the server it watches, private file storage, and network-wide ad and tracker blocking — on hardware where an SD card won’t survive a Docker host’s constant writes for long.',
        built:
            'Set up a Raspberry Pi 4 with a 1 TB external hard drive, on the same Tailscale network as the VPS. It runs Pi-hole, Nextcloud, Uptime Kuma with phone alerts through ntfy, Beszel for resource stats, and the mail relay. To spare the SD card, Docker’s data and logs live on the external drive, logs are held in RAM with log2ram, and the journal is capped. OS packages update unattended, and a weekly job pulls new container images.',
        results: [
            'Off-box monitoring: if the VPS or a site goes down, the alert comes from a machine that isn’t affected',
            'Pi-hole and the monitoring dashboards are only reachable over Tailscale, with HTTPS, not from the public internet',
            'Set up to run unattended long term, with SD-card writes kept to a minimum and updates automatic',
        ],
    },
    {
        id: 'server-hardening',
        index: '05',
        title: 'Locking Down the Server',
        subtitle: 'SSH audit + firewall + Fail2ban',
        stack: ['OpenSSH', 'Fail2ban', 'UFW', 'Tailscale', 'unattended-upgrades'],
        stat: { value: '451', label: 'brute-force IPs banned' },
        problem:
            'My VPS provider warned of brute-force activity across its network. The logs showed thousands of failed root and admin logins against public SSH — and a cloud-init drop-in was quietly re-enabling password logins, even though the main sshd_config turned them off.',
        built:
            'Audited every accepted login by key fingerprint: root sessions all traced to Coolify’s management key over Docker’s internal network, and the rest to my own key over Tailscale. Disabled password logins where they were actually being set and confirmed the effective config with sshd -T. Configured Fail2ban to read the systemd journal (the box has no auth.log), with the Tailscale and Docker ranges allowlisted so it can never ban me or Coolify. Because Docker’s published ports bypass UFW, added DOCKER-USER rules so internal app ports can’t be reached from the public interface, bound the database to localhost, and turned on unattended security upgrades.',
        results: [
            'Key-only SSH: password guessing no longer works against any account',
            'Every login on the box accounted for, with no unexplained access',
            'Brute-force sources banned automatically, without any risk of locking out the deployment platform',
        ],
    },
    {
        id: 'app-security',
        index: '06',
        title: 'Hardening the Apps',
        subtitle: 'Secrets, rate limits, least privilege',
        stack: ['nginx', 'Redis', 'Spring Boot', 'Docker', 'CSP'],
        stat: { value: '78', label: 'Wordle backend tests' },
        problem:
            'Auditing my own public repos turned up real gaps: this site was set up to bake a GitHub token into its public JavaScript, Wordle let anyone create unlimited puzzles that each call an external API, my Discord bot’s container ran as root, and the sites sent almost no security headers.',
        built:
            'Moved this site’s GitHub calls behind an nginx proxy with an hour of shared caching, the token held server-side, only this account’s repos allowed, and a per-IP rate limit. Added Redis-backed per-IP rate limiting to Wordle’s API, taking the client IP from X-Forwarded-For only when it comes from the reverse proxy so it can’t be spoofed. Made the bot drop to an unprivileged user at startup, migrating existing root-owned volumes in place. Added a strict Content-Security-Policy and frame, referrer and permissions policies to both sites.',
        results: [
            'No secrets in client code — the GitHub token never reaches the browser',
            'Visitors never hit GitHub’s rate limit, and the projects list keeps working even when GitHub is down',
            'Abusive clients get a 429 with Retry-After without affecting anyone else — covered by unit tests and checked end to end',
        ],
    },
];

/** Things that broke along the way, and what fixed them. */
const INCIDENTS = [
    {
        id: 'captcha-lockout',
        title: 'A captcha that wouldn’t verify',
        symptom: 'After the move to Calagopus, logins failed the captcha check with the Google reCAPTCHA v3 key I already had.',
        cause: 'The v3 key just wouldn’t work with Calagopus, and rather than sink more time into a third-party dependency I didn’t need, I looked at what the rest of the stack already used.',
        fix: 'Switched to Cloudflare Turnstile in managed mode. DNS, proxying and certificates already run through Cloudflare, so it keeps the setup on one provider instead of adding Google to it.',
    },
    {
        id: 'pi-flapping',
        title: 'Every monitor going down at once',
        symptom: 'All Uptime Kuma monitors flapped together, which looked like everything was failing at the same time.',
        cause: 'The sites were fine. The Pi running the monitors was dropping off Wi-Fi about once a minute — the logs showed repeated disconnects while memory, load, power and signal were all healthy.',
        fix: 'Moved the Pi onto the 2.4 GHz band — editing its network config directly on the SD card, since by then it wouldn’t join the network at all — and it has had zero disconnects since. The lesson: a monitor needs to be more reliable than what it watches, or its alerts are noise.',
    },
    {
        id: 'smtp-block',
        title: 'Mail that never left the server',
        symptom: 'The mail server accepted messages but nothing reached outside inboxes.',
        cause: 'The VPS provider blocks every outbound SMTP port, and Stalwart’s resolver was also failing DNSSEC validation for gmail.com.',
        fix: 'Routed outbound mail over Tailscale to a Postfix relay on the Pi, which hands it to Brevo — sidestepping both problems without a paid email API.',
    },
    {
        id: 'relay-refused',
        title: 'The mail relay turning the VPS away',
        symptom: 'After the Pi came back up, the relay started refusing mail from the VPS, even though the VPS was on its allowlist.',
        cause: 'Docker rewrites the source address of incoming connections, so the relay saw mail arriving from its own Docker network gateway instead of the VPS’s Tailscale address.',
        fix: 'Pinned the relay’s Docker network to a fixed subnet and allowed only that gateway alongside the VPS, so the allowlist stays tight and survives restarts. Confirmed with a test send from the VPS.',
    },
];

/** Planned next steps for the stack. */
const ROADMAP = [
    ['Off-site backups', 'restic snapshots from the VPS to the Pi’s drive, so a lost server isn’t lost data'],
    ['Wired Pi + exit node', 'Ethernet for the Pi, which also lets it act as a Tailscale exit node'],
    ['Single sign-on', 'Authentik in front of the self-hosted dashboards, instead of separate logins'],
    ['Metrics and logs', 'Grafana and Loki, to go from “it’s down” to “here’s why” faster'],
];

/**
 * The "built" row of a case study. Collapsed by default so the cards skim as
 * problem → result; the full write-up opens in place.
 */
const BuiltRow = ({ text }) => {
    const [open, setOpen] = useState(false);
    const panelId = useId();

    return (
        <div className={`infra-row infra-built${open ? ' is-open' : ''}`}>
            <dt>built</dt>
            <dd>
                <button
                    type="button"
                    className="infra-built-toggle"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpen((o) => !o)}
                >
                    <span className="infra-built-sign" aria-hidden="true">{open ? '[−]' : '[+]'}</span>
                    {open ? 'hide the details' : 'how it was built'}
                </button>
                <div className="infra-built-panel" id={panelId} inert={!open}>
                    <div className="infra-built-inner">
                        <p>{text}</p>
                    </div>
                </div>
            </dd>
        </div>
    );
};

// The heading eases in on load; everything below rises in as it's scrolled to.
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

const Infrastructure = () => {
    return (
        <section className="infrastructure">
            <motion.span className="section-eyebrow" {...intro(0)}>{'// infrastructure'}</motion.span>
            <motion.h1 className="section-title" {...intro(1)}>The stack behind the projects</motion.h1>
            <motion.p className="infra-intro" {...intro(2)}>
                Alongside the software I build, I run the infrastructure it
                lives on. What started as a game server panel for playing with
                friends got repurposed to host my websites too — and outgrowing
                that led to a proper self-managed stack: reverse proxy, SSL,
                databases, transactional email, monitoring and a private network,
                across a VPS and a Raspberry Pi that I manage and secure end to
                end.
            </motion.p>

            <motion.div {...intro(3)}>
                <InfraTopology />
            </motion.div>

            {CASE_STUDIES.map((cs) => (
                <motion.div className="infra-card" id={cs.id} key={cs.id} {...reveal}>
                    <div className="infra-header">
                        <div className="infra-titles">
                            <span className="infra-index">{cs.index}</span>
                            <div>
                                <h2 className="infra-title">{cs.title}</h2>
                                <p className="infra-subtitle">{cs.subtitle}</p>
                            </div>
                        </div>
                        {cs.stat && (
                            <div className="infra-stat">
                                <span className="infra-stat-value">{cs.stat.value}</span>
                                <span className="infra-stat-label">{cs.stat.label}</span>
                            </div>
                        )}
                    </div>

                    <dl className="infra-body">
                        <div className="infra-row">
                            <dt>problem</dt>
                            <dd>{cs.problem}</dd>
                        </div>
                        <BuiltRow text={cs.built} />
                        <div className="infra-row">
                            <dt>result</dt>
                            <dd>
                                <ul className="infra-results">
                                    {cs.results.map((r, i) => (
                                        <li key={i}>{r}</li>
                                    ))}
                                </ul>
                            </dd>
                        </div>
                    </dl>

                    <ul className="infra-stack" aria-label="Stack">
                        {cs.stack.map((t) => (
                            <li key={t}>{t}</li>
                        ))}
                    </ul>
                    {cs.more && (
                        <a href={cs.more.href} className="infra-incident-more">
                            {cs.more.label} <FiArrowRight aria-hidden="true" />
                        </a>
                    )}
                </motion.div>
            ))}

            <motion.div className="infra-extra" {...reveal}>
                <h2 className="infra-extra-title">
                    <span className="infra-extra-eyebrow">{'// incidents'}</span>
                    What broke, and what fixed it
                </h2>
                <div className="infra-incidents">
                    {INCIDENTS.map((inc) => (
                        <article className="infra-incident" key={inc.id}>
                            <h3 className="infra-incident-title">{inc.title}</h3>
                            <dl className="infra-incident-log">
                                <div>
                                    <dt>symptom</dt>
                                    <dd>{inc.symptom}</dd>
                                </div>
                                <div>
                                    <dt>cause</dt>
                                    <dd>{inc.cause}</dd>
                                </div>
                                <div>
                                    <dt>fix</dt>
                                    <dd>{inc.fix}</dd>
                                </div>
                            </dl>
                            {/* The full story lives on /notes, under the same id. */}
                            <a href={`/notes#${inc.id}`} className="infra-incident-more">
                                Full write-up <FiArrowRight aria-hidden="true" />
                            </a>
                        </article>
                    ))}
                </div>
            </motion.div>

            <motion.div className="infra-extra" {...reveal}>
                <h2 className="infra-extra-title">
                    <span className="infra-extra-eyebrow">{'// next'}</span>
                    Where it’s heading
                </h2>
                <ul className="infra-roadmap">
                    {ROADMAP.map(([title, detail]) => (
                        <li key={title}>
                            <span className="infra-roadmap-box" aria-hidden="true">[ ]</span>
                            <span className="infra-roadmap-title">{title}</span>
                            <span className="infra-roadmap-detail">{detail}</span>
                        </li>
                    ))}
                </ul>
            </motion.div>
        </section>
    );
};

export default Infrastructure;
