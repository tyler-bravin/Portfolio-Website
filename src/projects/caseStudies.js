/**
 * @file caseStudies.js
 * @description Content for the /projects/* case-study pages. Each page is
 * built from one entry: a header, a facts strip, screenshots, then sections.
 * A section body uses the same blocks as /notes: { p }, { list }, { code }.
 * @author Tyler Bravin
 */

export const CASE_STUDIES = {
    ksb: {
        slug: 'ksb-litter',
        eyebrow: '// case study',
        title: 'KSB Litter Detection',
        lede: 'A mobile app for Keep Scotland Beautiful that lets surveyors record GPS-tagged video of litter, review it on the device, and submit it for detection. I designed and built it solo during my placement, and it’s being rolled out to councils across Scotland.',
        facts: [
            ['role', 'Sole developer'],
            ['when', 'Placement, summer 2025'],
            ['platform', 'Android (React Native / Expo)'],
            ['status', 'Rolling out to councils'],
        ],
        stack: ['React Native', 'Expo', 'Firebase Auth', 'expo-camera', 'expo-location', 'react-native-maps', 'AsyncStorage'],
        shots: {
            kind: 'phone',
            items: [
                { src: '/projects/ksb/welcome.webp', alt: 'The app’s welcome screen: Keep Scotland Beautiful logo, “Litter Recording App” and a Let’s Start button', caption: 'Welcome' },
                { src: '/projects/ksb/home.webp', alt: 'The home screen: buttons for cache map, record, review videos, location history, help and activity', caption: 'Home' },
                { src: '/projects/ksb/help.webp', alt: 'The help screen with sections for an app tour, FAQs, support, about and terms', caption: 'Help and app tour' },
            ],
        },
        links: [],
        private: 'The repository belongs to Keep Scotland Beautiful, so it’s private. I’m happy to walk through the code in an interview.',
        sections: [
            {
                title: 'The problem',
                body: [
                    { p: 'Keep Scotland Beautiful surveys litter across streets and sites. The aim was to capture those surveys as video, tagged with where they were filmed, so the footage could be reviewed and passed on for litter detection.' },
                    { p: 'The people using it are out in the field, often with patchy signal, so the app had to keep working offline and be simple enough to use one-handed while walking.' },
                ],
            },
            {
                title: 'What I built',
                body: [
                    {
                        list: [
                            'Video recording with continuous GPS tracking. Each clip stores where it started and where it ended.',
                            'An on-device library: recordings, thumbnails and metadata are saved locally, then reviewed and submitted from a queue.',
                            'Offline maps: surveyors pick an area before going out, and the app caches its map tiles for use without signal.',
                            'Location history showing the path walked during each recording.',
                            'Firebase accounts (register, log in, reset password) and an onboarding step that asks for camera and location permission before anything else.',
                            'In-app help with an app tour, FAQs and support details.',
                        ],
                    },
                ],
            },
            {
                title: 'Problems worth mentioning',
                body: [
                    { p: 'Start locations were sometimes wrong. The location watcher updates state many times a second, and when recording started the handler could read a stale value from the last render. I moved the start point into a ref, which always holds the latest value without waiting for a re-render:' },
                    { code: 'const startLocationRef = useRef(null);\n// on record start\nstartLocationRef.current = currentUserLocation;\n// on record stop\nsaveClip({ startLocation: startLocationRef.current, endLocation: currentUserLocation });' },
                    { p: 'Video recording through the camera component had a stubborn bug that took targeted debugging to isolate and fix.' },
                    { p: 'Builds took around two minutes each, which slows every change. I reworked the build pipeline and got that down to about 30 seconds.' },
                ],
            },
            {
                title: 'What I’d do next',
                body: [
                    { p: 'An iOS build: the code is cross-platform, so it’s mostly a matter of testing on devices.' },
                ],
            },
        ],
    },

    studyHub: {
        slug: 'study-hub',
        eyebrow: '// case study',
        title: 'Study Hub',
        lede: 'A real-time study platform for student groups: group chat, direct messages, friends, presence and shared exam countdowns. I’m building it with one other developer, and I’ve written most of the real-time and social features.',
        facts: [
            ['role', 'Full-stack, frontend-led'],
            ['team', 'Two developers (ForthByte)'],
            ['when', 'June 2026 – present'],
            ['status', 'In active development'],
        ],
        stack: ['React 19', 'TypeScript', 'Zustand', 'FastAPI', 'SQLAlchemy', 'PostgreSQL', 'Redis', 'WebSockets', 'JWT', 'Docker'],
        shots: {
            kind: 'browser',
            items: [
                { src: '/projects/study-hub/group.webp', alt: 'A study group’s general channel with a conversation between five members and a member list showing who is online', caption: 'Group chat with a live member list' },
                { src: '/projects/study-hub/exams.webp', alt: 'The exam countdown page listing five exams with days, hours and minutes remaining, coloured by urgency', caption: 'Exam countdowns, coloured by urgency' },
                { src: '/projects/study-hub/dashboard.webp', alt: 'The dashboard showing counts of groups, friends and upcoming exams, with cards for features in development', caption: 'Dashboard' },
                { src: '/projects/study-hub/login.webp', alt: 'The sign-in page with the tagline “Study smarter, together.”', caption: 'Sign in' },
            ],
        },
        shotsNote: 'Screenshots are from a local copy with demo data.',
        links: [{ href: 'https://github.com/ForthByte/studyhub', label: 'View on GitHub', icon: 'github' }],
        sections: [
            {
                title: 'The idea',
                body: [
                    { p: 'Study groups end up spread across a group chat, a shared drive and everyone’s own calendar. Study Hub puts the group in one place: create or join a group with an invite code, then talk, plan and keep track of exams together.' },
                ],
            },
            {
                title: 'What I built',
                body: [
                    {
                        list: [
                            'Real-time group chat over WebSockets: channels, message history and typing indicators.',
                            'Friends and direct messages: requests, accept and decline, and live DMs.',
                            'Online presence: a Discord-style member list showing who’s online in each group.',
                            'Exam countdowns, personal or shared with a group, colour-coded as they get closer.',
                            'The auth flow on the frontend: login, register, and silent token refresh.',
                            'The design system: light and dark themes and the glass-card look across the app.',
                        ],
                    },
                ],
            },
            {
                title: 'Problems worth mentioning',
                body: [
                    { p: 'Presence that doesn’t lie. Marking people offline when they disconnect fails whenever a tab closes without saying goodbye. Instead, each client sends a heartbeat that refreshes a short-lived Redis key; if the heartbeats stop, the key expires and the user drops to offline on their own.' },
                    { p: 'Several requests failing at once. Access tokens last 15 minutes. When one expired, every request in flight got a 401 and each tried to refresh the token, and with refresh-token rotation all but the first refresh failed. Now the first 401 starts a refresh and the rest wait in a queue, then replay with the new token.' },
                    { p: 'Sockets dropping in development. React’s strict mode mounts components twice, which closed the chat connection when it was stored in Zustand. Keeping the socket outside the store, with the store only holding messages, fixed it, and also fixed reconnects when moving between pages.' },
                    { p: 'Many server processes. A message has to reach people connected to other backend processes, so messages go through Redis pub/sub rather than living in one process’s memory.' },
                ],
            },
            {
                title: 'Working in a team',
                body: [
                    { p: 'With two of us on one codebase, we agree the API shape before building against it, work on feature branches, and review each other’s pull requests. My partner built the original auth and groups backend; I built on top of it, from the chat backend to the friends system, and did most of the frontend.' },
                ],
            },
            {
                title: 'What’s next',
                body: [
                    { p: 'Shared notes, a task board, and flashcards with spaced repetition (SM-2). It’s deployed, but I’m keeping it private until those are in.' },
                ],
            },
        ],
    },
    wordle: {
        slug: 'wordle',
        eyebrow: '// case study',
        title: 'Wordle Clone',
        lede: 'A Wordle clone with a Java and Spring Boot backend and a React and TypeScript frontend, with daily, endless and custom-link modes. I built it to have a Spring Boot project I could run properly: tested, containerised and self-hosted on my own server.',
        facts: [
            ['role', 'Solo, full-stack'],
            ['backend', 'Java 21, Spring Boot 3'],
            ['tests', '78 backend tests'],
            ['status', 'Live'],
        ],
        stack: ['Java 21', 'Spring Boot', 'Redis', 'React 19', 'TypeScript', 'Vite', 'Docker', 'nginx', 'Coolify'],
        shots: {
            kind: 'tall',
            items: [
                { src: '/projects/wordle/daily-mode.webp', alt: 'Daily mode solved in three guesses, with the word’s definition, stats and a countdown to the next word', caption: 'Daily mode, solved' },
                { src: '/projects/wordle/endless-mode.webp', alt: 'Endless mode mid-round, with the on-screen keyboard showing used letters', caption: 'Endless mode' },
            ],
        },
        links: [
            { href: 'https://wordle.tylerbravin.dev/', label: 'Play it', icon: 'live' },
            { href: 'https://github.com/tyler-bravin/Wordle-Clone', label: 'View on GitHub', icon: 'github' },
        ],
        sections: [
            {
                title: 'Why build a Wordle clone',
                body: [
                    { p: 'Most of my projects are React on the front and Python or Node behind it. I wanted a Spring Boot project that went past the tutorial stage: real game rules, tests, sessions that survive a restart, rate limiting, and a proper deployment. A word game is small enough to finish and has more edge cases than it looks.' },
                ],
            },
            {
                title: 'What I built',
                body: [
                    {
                        list: [
                            'Daily mode: one word per day, the same for every player, picked from a fixed-seed shuffle of the answer list, so it’s stable across restarts without just going alphabetically.',
                            'Endless mode: a shuffle bag per player, so every answer comes up once before anything repeats.',
                            'Custom puzzles: pick any real word of 3 to 8 letters and a number of guesses, and share a link that expires after up to 48 hours.',
                            'Hard mode, a definition lookup when a game ends, stats per mode, and sound effects generated with the Web Audio API instead of audio files.',
                        ],
                    },
                ],
            },
            {
                title: 'Problems worth mentioning',
                body: [
                    { p: 'Keeping the answer secret. If the answer is sent to the browser, anyone can read it in the network tab. So the server scores every guess and only sends back correct, present or absent for each letter. The answer is only revealed once the game ends.' },
                    { p: 'Duplicate letters. Scoring a guess like “speed” against “abide” is where most clones go wrong: an E can only be marked present as many times as the answer still has unused Es. The scoring lives in one class with its own test suite for those cases.' },
                    { p: 'Surviving a redeploy. Game sessions and endless shuffle bags live in Redis, not the server’s memory, so a game in progress carries on after a restart, and the backend could run as more than one instance.' },
                    { p: 'Abuse. Creating a custom puzzle calls an external dictionary API, so requests are rate-limited per IP in Redis, answering 429 with a Retry-After header. The client IP is only taken from X-Forwarded-For when the request comes through my own proxy, so the header can’t be spoofed to dodge the limit.' },
                ],
            },
            {
                title: 'How it runs',
                body: [
                    { p: 'Multi-stage Docker builds for both halves, with nginx serving the frontend, deployed through Coolify on my VPS behind Traefik. GitHub Actions runs the backend tests and the frontend lint and type checks on every push.' },
                ],
            },
        ],
    },

    calagopus: {
        slug: 'calagopus-extensions',
        eyebrow: '// case study',
        title: 'Calagopus extensions',
        lede: 'Six open-source extensions for Calagopus, the Rust-based game server panel I run for friends. Each one fixes something I hit while running the panel day to day. They’re written in Rust and TypeScript against the panel’s own code, and each is released with CI that builds it inside a real panel checkout.',
        facts: [
            ['role', 'Author and maintainer'],
            ['count', 'Six extensions, MIT licensed'],
            ['built with', 'Rust, TypeScript, React'],
            ['tested on', 'Calagopus 1.2.11'],
        ],
        stack: ['Rust', 'Axum', 'SQLx', 'PostgreSQL', 'TypeScript', 'React', 'Mantine', 'TanStack Query', 'GitHub Actions'],
        links: [{ href: 'https://github.com/tyler-bravin?tab=repositories&q=calagopus', label: 'All six on GitHub', icon: 'github' }],
        sections: [
            {
                title: 'Why write extensions',
                body: [
                    { p: 'I moved the game servers I host from Pterodactyl to Calagopus (the move is on the infrastructure page). Calagopus is newer, and running it for real turned up gaps: things the panel nearly did, or did in a way that cost admins time. Its extension system lets you add pages, routes and form fields without forking the panel, so I fixed them there.' },
                    { p: 'Each extension follows the panel’s own rules rather than working around them: the same permission checks, the same models, the same email templates. They should feel like part of the panel, not something bolted on.' },
                ],
            },
            {
                title: 'The extensions',
                body: [
                    {
                        cards: [
                            {
                                title: 'Welcome Email',
                                href: 'https://github.com/tyler-bravin/calagopus-welcome-email',
                                img: '/projects/calagopus/welcome-email.webp',
                                alt: 'The admin Create User form with a Send setup email switch below the password field',
                                text: 'The panel has a “set your password” email, but the admin form never sends it. This adds a switch that does. It also found a mismatch: the email says the link lasts 20 minutes while the panel honoured it for an hour, so a background job now expires unused links at 20.',
                            },
                            {
                                title: 'Node Capacity',
                                href: 'https://github.com/tyler-bravin/calagopus-node-capacity',
                                img: '/projects/calagopus/node-capacity.webp',
                                alt: 'Node Capacity page with allocated and used memory and disk meters per node and an overallocation warning',
                                text: 'Shows what each node offers, what’s been promised to servers, and what’s actually in use. Nodes are queried in parallel with a 5-second timeout each, so one offline node shows as unreachable instead of hanging the page.',
                            },
                            {
                                title: 'Email Editor',
                                href: 'https://github.com/tyler-bravin/calagopus-email-editor',
                                img: '/projects/calagopus/email-editor.webp',
                                alt: 'Email editor with a template list, HTML editor and live rendered preview',
                                text: 'A live preview for email templates, rendered by the same engine that sends the mail. It shows template errors as you type and warns about variables nothing defines, which otherwise just print nothing. The preview runs in a fully sandboxed iframe.',
                            },
                            {
                                title: 'Bulk Share',
                                href: 'https://github.com/tyler-bravin/calagopus-bulk-share',
                                img: '/projects/calagopus/bulk-share.webp',
                                alt: 'Bulk Share page with a user selected and servers ticked to add, update or remove',
                                text: 'Give someone access to many servers at once, change their permissions everywhere, or remove them from all of them. Every server still goes through the panel’s own subuser checks, so you can never grant more than you have.',
                            },
                            {
                                title: 'Tab Visibility',
                                href: 'https://github.com/tyler-bravin/calagopus-tab-visibility',
                                img: '/projects/calagopus/tab-visibility.webp',
                                alt: 'Tab Visibility admin page listing server tabs with rules limiting them to certain nests and eggs',
                                text: 'Choose which server tabs appear for which games, so a Minecraft plugin installer doesn’t show up on a Rust server. It works on tabs added by other extensions too, and the rules load with the server so hidden tabs never flash up.',
                            },
                            {
                                title: 'Subuser Picker',
                                href: 'https://github.com/tyler-bravin/calagopus-subuser-picker',
                                img: '/projects/calagopus/subuser-picker.webp',
                                alt: 'Create Subuser modal with a search list of existing accounts',
                                text: 'Turns the subuser email box into a search over existing accounts. Regular users only see people they already share a server with; only admins can search everyone. Search input is escaped so wildcards match literally.',
                            },
                        ],
                    },
                ],
            },
            {
                title: 'How they’re built and released',
                body: [
                    { p: 'Each extension has a Rust backend (Axum routes, SQLx queries against the panel’s Postgres) and a TypeScript frontend that hooks into the panel’s own components, forms and permission picker. GitHub Actions checks out the real panel, builds the extension inside it, and packages a release, so a release always compiles against the panel version it claims to support.' },
                    { p: 'Along the way I found a core behaviour worth reporting upstream: the panel only sends its account-created email for subuser invites and API calls, never from the admin form, the CLI or imports.' },
                ],
            },
        ],
    },

    dissertation: {
        slug: 'dissertation',
        eyebrow: '// honours dissertation',
        title: 'Wind farm layout optimisation',
        lede: 'My honours project at Stirling: where should wind turbines go so that the wake behind each one costs the others as little energy as possible? I compared a genetic algorithm, differential evolution and random search, then tested four mutation strategies for the genetic algorithm across ten seeds each.',
        facts: [
            ['degree', 'BSc (Hons), University of Stirling'],
            ['supervisor', 'Gabriela Ochoa'],
            ['submitted', 'April 2026'],
            ['built with', 'Java, WindFLO, JFreeChart'],
        ],
        stack: ['Java', 'Gradle', 'WindFLO', 'JFreeChart', 'Genetic algorithms', 'Differential evolution'],
        links: [{ href: 'https://github.com/tyler-bravin/WindFLO', label: 'Code on GitHub', icon: 'github' }],
        sections: [
            {
                title: 'The problem',
                body: [
                    { p: 'Every turbine leaves a wake: slower, more turbulent air behind it. Put another turbine in that wake and it produces less. Finding the layout that loses least is a hard search problem: the positions are continuous, every turbine affects every other, and there’s no gradient to follow. That’s why evolutionary algorithms are the usual tool.' },
                    { p: 'Most studies compare whole algorithm families. I wanted to go a level down and look at one design choice inside the genetic algorithm, the mutation operator, and how much it changes the result.' },
                ],
            },
            {
                title: 'What I built',
                body: [
                    {
                        list: [
                            'Three optimisers in Java on top of WindFLO, an open-source wind farm simulator: random search as a baseline, a genetic algorithm and differential evolution, all with the same budget of 12,000 evaluations per run.',
                            'Four mutation operators for the genetic algorithm, swappable through an enum without touching the rest of the code: Gaussian, adaptive Gaussian (the step shrinks from 80 m to 5 m over the run), uniform reset, and a repulsion operator that pushes turbines away from their nearest neighbour.',
                            'Constraint repair instead of penalties: any turbine closer than 308 m to another is moved, so every layout scored is a legal one.',
                            'An experiment harness that runs every configuration over ten fixed seeds, writes one CSV per run, and draws the convergence and box plots. Running it again gives byte-for-byte identical output.',
                        ],
                    },
                ],
            },
            {
                title: 'What the results showed',
                body: [
                    { chart: 'windflo' },
                    { p: 'Differential evolution and the uniform-reset genetic algorithm found the same best layout on all ten seeds. Adaptive Gaussian and plain Gaussian were close behind and too close to call apart, and repulsion was the least reliable.' },
                    { p: 'But look at the scale: every run of every method finished within a few billionths of the best layout, and random search found it outright on one seed. The differences are real and repeatable, but tiny.' },
                ],
            },
            {
                title: 'What I’d do differently',
                body: [
                    { p: 'The honest reading is that the problem was too easy. With five turbines on a 7 km by 14 km site, there’s room to place them almost anywhere without wakes overlapping, so even random search gets close. Uniform reset “winning” says more about the problem than the operator: on a crowded farm, throwing turbines to random spots would fall apart.' },
                    {
                        list: [
                            'Check the problem is hard enough before running the full experiment. A quick run of random search at 5, 20 and 50 turbines would have shown where the algorithms start to separate.',
                            'Use more seeds and test for significance. Ten seeds is enough to describe the results, not to prove that two close strategies differ.',
                            'Tune each operator’s settings, rather than fixing one set for all of them, so the comparison is fair to each.',
                            'Plot the layouts, not just the scores. A picture of where each method put the turbines would show whether near-identical scores came from near-identical layouts.',
                        ],
                    },
                    { p: 'What did work was the harness. Because everything was seeded and logged, I could see exactly how close the methods were rather than guessing from one lucky run. It also caught a bug: an early validation run had the farm set to 800 m wide by mistake.' },
                ],
            },
        ],
    },
};

export const CASE_STUDY_ORDER = ['ksb', 'studyHub', 'wordle', 'calagopus', 'dissertation'];
