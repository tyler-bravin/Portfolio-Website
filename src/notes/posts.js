/**
 * @file posts.js
 * @description The write-ups on /notes. Each is a full version of an incident
 * summarised on /infra (which links here by id), told as what I saw, what I
 * ruled out, what it actually was, and what I changed.
 *
 * A body is a list of blocks: { p }, { h } (subheading), { list } or
 * { code } (a short config or log excerpt). Addresses, hostnames and account
 * names are left out on purpose.
 * @author Tyler Bravin
 */

export const POSTS = [
    {
        id: 'pi-flapping',
        title: 'Every monitor going down at once',
        summary: 'All my uptime alerts fired together. Nothing was down: the Pi doing the monitoring kept dropping off Wi-Fi.',
        tags: ['raspberry pi', 'networking', 'monitoring'],
        body: [
            { h: 'What I saw' },
            {
                p: 'Every Uptime Kuma monitor started flapping at the same time: websites, the game panel, the mail server, all going down and coming back within a minute or so. Things that share nothing failing together usually means the problem is in the thing they do share. Here, that was the monitor itself.',
            },
            { h: 'Ruling things out' },
            {
                p: 'The sites were fine from anywhere else. On the Pi, memory, load, power and Wi-Fi signal all looked healthy. The kernel log told a different story: the Pi was dropping off the 5 GHz network roughly every 60 seconds, and the disconnects were coming from its own side.',
            },
            { code: 'reason=3 locally_generated=1' },
            {
                p: 'Reason 3 means the station is leaving, and locally_generated=1 means the Pi decided to leave, not the router. So it wasn’t interference kicking it off; the Pi’s Wi-Fi stack kept giving up on the connection. Turning off driver roaming, pinning the access point and overriding the management-frame protection setting didn’t stop it, and by the end the Pi wouldn’t join the network at all.',
            },
            { h: 'The fix' },
            {
                p: 'With the Pi off the network, I edited its NetworkManager connection directly on the SD card: locked it to the 2.4 GHz band and took out the access-point pin and the protection override I’d added while testing.',
            },
            { code: '[wifi]\nband=bg' },
            {
                p: 'It came back on channel 11 at −41 dBm and has had zero disconnects since.',
            },
            { h: 'What I took from it' },
            {
                list: [
                    'A monitor has to be more reliable than the things it watches. Otherwise its alerts are noise, and noise gets ignored.',
                    'Correlated failures point at shared dependencies first.',
                    'Wi-Fi was always the weak link. Ethernet is the proper long-term fix, and I need it anyway to run the Pi as a Tailscale exit node.',
                ],
            },
            {
                p: 'Fixing this caused the next incident: the reboot broke the mail relay.',
                next: 'relay-refused',
            },
        ],
    },
    {
        id: 'relay-refused',
        title: 'The mail relay turning the VPS away',
        summary: 'After a reboot, my own mail relay started refusing mail from the one server it exists to serve.',
        tags: ['docker', 'postfix', 'networking'],
        body: [
            { h: 'What I saw' },
            {
                p: 'Outbound mail from the VPS goes through a Postfix relay on the Pi (the next post explains why). After the Pi came back from the Wi-Fi fix, the relay started rejecting the VPS, even though the VPS’s Tailscale address was on its allowlist.',
            },
            { h: 'Why' },
            {
                p: 'The relay runs in Docker. Docker rewrites the source address of incoming connections, so Postfix never saw the VPS’s address. It saw the gateway of its own Docker network, which wasn’t on the allowlist. Docker picks that network’s subnet when the network is created, so the gateway address isn’t guaranteed to stay the same when the stack is recreated.',
            },
            { h: 'The fix' },
            {
                p: 'The quick fix would have been allowing the whole Docker range. That makes the allowlist pointless. Instead I pinned the relay’s network to a fixed subnet, so the gateway is predictable, and allowed exactly three things: loopback, the VPS, and that one gateway address.',
            },
            { code: 'networks:\n  default:\n    ipam:\n      config:\n        - subnet: 172.30.250.0/24' },
            {
                p: 'The relay also only listens on the Pi’s Tailscale address, so nothing on the public internet can reach it at all. A test send from the VPS with swaks went through.',
            },
            { h: 'What I took from it' },
            {
                list: [
                    'When an allowlist suddenly fails, check what source address the service actually sees. Proxies, NAT and container networking all change it.',
                    'Make the fix survive restarts. A rule that only works until the next reboot is a future incident.',
                ],
            },
        ],
    },
    {
        id: 'smtp-block',
        title: 'Mail that never left the server',
        summary: 'My self-hosted mail server accepted everything and delivered nothing, for two separate reasons.',
        tags: ['email', 'stalwart', 'tailscale'],
        body: [
            { h: 'What I saw' },
            {
                p: 'Study Hub, the game panel and Coolify all need to send email: verification links, notifications, alerts. I set up Stalwart on the VPS to handle it without paying for an email API. It accepted messages happily, and none of them reached an outside inbox.',
            },
            { h: 'Two problems, not one' },
            {
                list: [
                    'The VPS provider blocks every outbound SMTP port (25, 465, 587 and 2525), so the server couldn’t connect to anyone else’s mail server.',
                    'Separately, Stalwart’s DNS resolver was failing DNSSEC validation for gmail.com, so direct delivery to Gmail wouldn’t have worked even with the ports open.',
                ],
            },
            {
                p: 'I could have asked the provider to unblock the ports, but that only solves the first problem, and depends on someone else saying yes.',
            },
            { h: 'The fix' },
            {
                p: 'I already had a Raspberry Pi at home on the same Tailscale network, with a normal home connection that can send mail. So the VPS hands outside mail to the Pi, and the Pi hands it to Brevo’s free SMTP relay (300 emails a day, plenty for system mail). In Stalwart that’s one routing rule:',
            },
            { code: "IF is_local_domain(rcpt_domain) THEN 'local' ELSE 'pi-relay'" },
            {
                p: 'The relay on the Pi is Postfix in Docker. It only listens on the Pi’s Tailscale address, only accepts mail from the VPS, and only for my own domain, so it can’t be abused as an open relay. SPF and DKIM records cover Brevo, so the mail passes the checks receiving servers run. It scores 9.5 out of 10 on mail-tester.com.',
            },
            { h: 'A gotcha I found later' },
            {
                p: 'Stalwart reads its TLS certificate from the file Coolify’s proxy renews. Each renewal resets the key file’s permissions so Stalwart can no longer read it, and nothing complains until Stalwart next restarts and can’t load its certificate. A weekly job now fixes the permissions and restarts Stalwart, so a renewal can’t quietly break mail.',
            },
            { h: 'What I took from it' },
            {
                list: [
                    'When something fails, keep looking after the first cause. Fixing only the port block would have left Gmail delivery broken.',
                    'Using hardware I already had beat both paying for an API and waiting on the provider.',
                ],
            },
        ],
    },
    {
        id: 'captcha-lockout',
        title: 'A captcha that wouldn’t verify',
        summary: 'Moving the game panel to Calagopus locked me out of my own login.',
        tags: ['calagopus', 'cloudflare', 'auth'],
        body: [
            { h: 'What I saw' },
            {
                p: 'After migrating the game server panel from Pterodactyl to Calagopus, every login failed its captcha check, mine included. The captcha was meant to keep bots off the login page. Instead it kept everyone off it.',
            },
            { h: 'Why' },
            {
                p: 'The key I carried over was a Google reCAPTCHA v3 key, and it didn’t match the reCAPTCHA version the panel’s login was checking against. A key for one version won’t verify the other’s tokens, so every attempt failed.',
            },
            { h: 'The fix' },
            {
                p: 'I could have made a new Google key of the right type. But DNS, proxying and certificates for the site already run through Cloudflare, so I switched to Cloudflare Turnstile in managed mode instead. That keeps the setup on one provider rather than adding Google to it, and Turnstile usually passes real people without making them solve anything.',
            },
            {
                p: 'While I was there I set Cloudflare up properly for the panel: caching bypassed for it, since a live control panel shouldn’t be served stale, Rocket Loader and email obfuscation off so they don’t rewrite the panel’s pages, SSL on Full (strict), and Bot Fight Mode deliberately left off. Admin accounts also have to use 2FA.',
            },
            { h: 'What I took from it' },
            {
                list: [
                    'Migrations break the settings that come along without being checked, not the parts you rebuild.',
                    'When replacing a dependency, look at what the stack already relies on before adding a new provider.',
                ],
            },
        ],
    },
];

export const POSTS_BY_ID = Object.fromEntries(POSTS.map((post) => [post.id, post]));
