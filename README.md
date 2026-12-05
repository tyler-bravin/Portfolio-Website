# Personal Portfolio Website

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](https://github.com/tyler-bravin/Portfolio-Website/blob/master/LICENSE)

A personal portfolio website built with **React** and **Vite**, designed around an "engineering workstation" aesthetic — graphite surfaces, an amber terminal accent, and a monospace-led type system (Archivo, IBM Plex Sans, JetBrains Mono). It features a fastfetch-style system readout with a working terminal, a hand-written Study Hub case study, and dynamically fetches project data directly from the GitHub API.

<br>

<img src="./assets/Website-Dark.png" alt="A screenshot of the portfolio website with a dark theme">

---

### ✨ Key Features
* **System Readout Hero**: A fastfetch-style terminal panel summarising who I am — a nod to my daily-driver Linux setup.
* **Interactive Terminal**: The readout prompt actually works — try `help`, `whoami`, `cd projects`, `cv`, or `sudo` and see what happens.
* **Featured Case Study**: A hand-written deep dive into Study Hub (built under the ForthByte org), covering the real-time architecture — WebSockets, Redis presence, and JWT refresh queueing.
* **GitHub API Integration**: Recent projects are pulled live from the GitHub API — descriptions, languages, stars — and open into full README modals. Requests go through a cached nginx proxy on the site's own domain, so the optional GitHub token stays on the server and visitors never hit GitHub's rate limit.
* **Project Carousel**: Repos display in a scroll-snap carousel — three per view with arrow controls on desktop, native swipe with a peek of the next card on mobile.
* **Dynamic Theme Switching**: Toggle between dark and light themes, with your preference saved in local storage and matching favicons per theme (plus an adaptive SVG favicon that follows the browser's colour scheme).
* **Scrollspy Navigation**: The header highlights whichever section is currently on screen.
* **Smooth Animations**: Utilises **Framer Motion** for subtle, professional animations and transitions on page load and scroll, with `prefers-reduced-motion` respected.
* **Social & SEO Ready**: Open Graph and Twitter card meta with a generated share image, JSON-LD Person schema, and an RFC 9116 `security.txt`.
* **Responsive Design**: The layout adapts seamlessly to a range of devices, from desktops to mobile phones.

---

### 💻 Technologies Used
* **Frontend**: React.js, HTML5, CSS3, JavaScript
* **Build Tooling**: Vite
* **Deployment**: Docker (multi-stage build), nginx (static hosting, cached GitHub API proxy, security headers), Coolify
* **Styling & Theming**: CSS Custom Properties (Variables), Responsive CSS, scroll-snap
* **Animation**: `framer-motion`
* **Icons**: `react-icons`
* **API Integration**: GitHub REST API
* **Other Libraries**: `react-responsive-carousel` for image slideshows

---

### 🛠️ Installation & Setup

Follow these steps to get a local copy of the project up and running.

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/tyler-bravin/Portfolio-Website.git
    cd Portfolio-Website
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

    No environment variables are needed. Optionally, put `GITHUB_TOKEN=...` in a `.env` file to raise GitHub's rate limit while developing — the Vite dev server's `/gh` proxy reads it in Node, and it never ends up in the client bundle. (Don't name it `VITE_GITHUB_TOKEN`: anything prefixed `VITE_` is inlined into the public JavaScript.)

3.  **Start the development server:**
    ```bash
    npm run dev
    ```
    The application will now be running on `http://localhost:3000`.

4.  **Build for production:**
    ```bash
    npm run build
    ```
    The optimised output is written to `dist/`, and `npm run preview` serves it locally.

5.  **Or run the production container:**
    ```bash
    docker build -t portfolio .
    docker run -p 8080:80 -e GITHUB_TOKEN=... portfolio
    ```
    The site is on `http://localhost:8080`. `GITHUB_TOKEN` is optional.

---

### 🔒 How the GitHub data is fetched

The browser never calls `api.github.com` directly. `src/lib/github.js` requests `/gh/...` on the site's own domain, and nginx (`deploy/nginx.conf`) proxies that to GitHub:

* **Shared cache**: each response is cached for an hour, so the server makes a couple of dozen GitHub requests an hour however many people visit. If GitHub is down or rate-limiting, nginx keeps serving the last good copy.
* **Server-side token**: if the container has a `GITHUB_TOKEN` runtime variable, `deploy/40-github-auth.sh` turns it into the proxy's `Authorization` header at startup. It only exists in a root-only nginx file — never in the JavaScript sent to visitors.
* **Not an open proxy**: only `GET`s for this account's repo list, repos, READMEs and languages are forwarded; query strings are dropped so they can't bypass the cache, and each visitor IP is rate-limited.

`deploy/security-headers.conf` adds a strict Content-Security-Policy (`connect-src 'self'`, since all API traffic goes through the proxy) plus frame, referrer and permissions policies.

---

### 📜 License
This project is licensed under the MIT License. See the `LICENSE` file for details.
