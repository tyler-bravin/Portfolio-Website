/**
 * @file InfraTopology.jsx
 * @description Overview of the self-hosted stack: the edge, the VPS and the
 * Raspberry Pi, the Tailscale link between them, and the main traffic flows.
 * Built from plain HTML so it reflows to a single column on mobile.
 * @author Tyler Bravin
 */

import React from 'react';
import './Readout.css';

const NODES = [
    {
        id: 'vps',
        name: 'vps',
        meta: 'Ubuntu 22.04 · public',
        services: [
            ['traefik', 'reverse proxy, wildcard TLS'],
            ['coolify', 'web apps, Postgres, Redis'],
            ['calagopus', 'game panel + wings'],
            ['stalwart', 'mail server'],
            ['fail2ban + ufw', 'ssh keys only'],
        ],
    },
    {
        id: 'pi',
        name: 'raspberry pi 4',
        meta: 'Pi OS · 1 TB HDD · tailnet only',
        services: [
            ['postfix', 'outbound mail relay'],
            ['uptime kuma', 'monitoring, ntfy alerts'],
            ['beszel', 'resource stats'],
            ['pi-hole', 'network-wide DNS filtering'],
            ['nextcloud', 'private file storage'],
        ],
    },
];

const FLOWS = [
    ['web', ['visitor', 'cloudflare', 'traefik', 'app']],
    ['mail', ['stalwart', 'tailnet', 'postfix on the pi', 'brevo', 'inbox']],
    ['watch', ['uptime kuma', 'every site + service', 'ntfy', 'my phone']],
    ['admin', ['my pc', 'tailnet', 'ssh, keys only']],
];

const Link = ({ label }) => (
    <div className="topo-link" aria-hidden="true">
        <span className="topo-link-label">{label}</span>
        <span className="topo-link-line" />
    </div>
);

const Node = ({ node }) => (
    <div className={`topo-node topo-node-${node.id}`}>
        <div className="topo-node-head">
            <span className="topo-node-name">{node.name}</span>
            <span className="topo-node-meta">{node.meta}</span>
        </div>
        <ul className="topo-services">
            {node.services.map(([name, role]) => (
                <li key={name}>
                    <span className="topo-service-name">{name}</span>
                    <span className="topo-service-role">{role}</span>
                </li>
            ))}
        </ul>
    </div>
);

const InfraTopology = () => (
    <figure className="readout infra-topo">
        <div className="readout-titlebar">
            <span className="readout-dot" />
            <span className="readout-dot" />
            <span className="readout-dot" />
            <span className="readout-cmd">tyler@bravin:~/infra$ topology</span>
        </div>

        <div className="topo-grid">
            <div className="topo-edge">
                <div className="topo-edge-box">
                    <span className="topo-node-name">internet</span>
                    <span className="topo-node-meta">visitors, players</span>
                </div>
                <div className="topo-edge-box">
                    <span className="topo-node-name">cloudflare</span>
                    <span className="topo-node-meta">DNS, proxy, Turnstile</span>
                </div>
            </div>
            <Link label="https" />
            <Node node={NODES[0]} />
            <Link label="tailscale" />
            <Node node={NODES[1]} />
        </div>

        <dl className="topo-flows">
            {FLOWS.map(([name, hops]) => (
                <div className="topo-flow" key={name}>
                    <dt>{name}</dt>
                    <dd>
                        {hops.map((hop, i) => (
                            <React.Fragment key={hop}>
                                {i > 0 && <span className="topo-arrow" aria-hidden="true"> → </span>}
                                <span>{hop}</span>
                            </React.Fragment>
                        ))}
                    </dd>
                </div>
            ))}
        </dl>

        <figcaption className="infra-sr-only">
            Diagram: visitors reach the VPS through Cloudflare. The VPS runs Traefik,
            Coolify, the Calagopus game panel and the Stalwart mail server. It is linked
            over Tailscale to a Raspberry Pi 4 running a Postfix mail relay, Uptime Kuma,
            Beszel, Pi-hole and Nextcloud. Outbound mail goes from Stalwart over Tailscale
            to the Pi, then to Brevo.
        </figcaption>
    </figure>
);

export default InfraTopology;
