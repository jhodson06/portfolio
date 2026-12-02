# Joshua Hodson | Engineering Portfolio

This repository contains the source code for my personal engineering and software portfolio website (`joshuahodson.com`). The site is a static web application showcasing projects across robotics, mechanical design, embedded systems, and software engineering.

## 🚀 Features

- **Paper Trading Bot Widget:** A live-updating widget powered by Chart.js that fetches equity, cumulative return, and S&P 500 benchmark data from an autonomous Python trading bot.
- **Dynamic Backgrounds:** Custom HTML Canvas background animations featuring a swirling flow-field in light mode and digital rain in dark mode.
- **Dark/Light Mode:** A responsive, user-toggleable theme system.
- **Zero-Dependency Core:** Built with vanilla HTML5, CSS3, and JavaScript for fast load times.
- **Asset Pipeline:** Optimized WebP imagery, documentation PDFs, and sanitized source code samples organized under `assets/`.

## 📁 Projects Featured

- **PAROL6 Robotic Arm:** A 6-DOF desktop articulated robotic arm and pneumatic gripper built from self-sourced hardware, planetary/GT2 drivetrains, custom wire harnesses, and STM32 firmware.
- **Hexapod Robot:** A hardware and firmware overhaul of an 18-DOF walking hexapod featuring Arduino Mega shield wiring, redesigned 3D-printed legs, and PS2 controller inverse-kinematics gait tuning.
- **Algorithmic Trading Bot:** An autonomous, cloud-hosted Python bot executing an Opening Range Breakout paper-trading strategy via the Alpaca API on Oracle Cloud.
- **Local AI Workspace:** A privacy-first, locally orchestrated AI development environment utilizing Odysseus, OpenClaw, and Ollama.
- **Playing Card Dealer:** A first-year mechatronics team project built on LEGO Mindstorms EV3 with multi-sensor jam recovery and PID card dealing in C.
- **VEX Robotics:** A two-person 2023–24 VEX Over Under competition robot featuring a 4WD pipe-crossing drivetrain and dual-purpose vertical climb mechanism.
- **Additional Projects:** 3D printer extruder/motherboard rebuilds, a 25m+ ballista launcher, and focused mechanism prototypes.

## 🛠️ Architecture

- `index.html` — Main landing page featuring the 2×2 Major Projects grid, Additional Projects, and Skills.
- `parol6-project.html`, `hexapod-project.html`, `orb-algorithm.html`, `local-ai-workspace.html`, `playing-card-project.html`, `vex-robotics.html`, `additional-projects.html` — Individual project case studies.
- `styles.css` — Custom design system with CSS Grid/Flexbox layouts, reusable hardware specs strips, and CSS Variables for dynamic theming.
- `main.js` — Theme toggling, Chart.js portfolio/S&P 500 rendering, and HTML Canvas background animations.
- `assets/` — WebP imagery, sanitized code samples (`assets/code/`), and design documentation (`assets/docs/`).
- `scripts/` — Image optimization and responsive resizing utilities (`optimize.py`, `responsive.py`).
- `portfolio.json` — Daily-updated equity and S&P 500 benchmark data feeding the trading bot widget.
- `sitemap.xml` & `robots.txt` — Search engine indexing configuration.

## 💻 Running Locally

To view the portfolio locally, clone the repository and run a local static file server:

```bash
git clone https://github.com/jhodson06/portfolio.git
cd portfolio
python -m http.server 8000
```

Navigate to `http://localhost:8000` in your browser.

## 📬 Contact

- **Email:** jhodson@uwaterloo.ca
- **LinkedIn:** [jhodson](https://www.linkedin.com/in/jhodson/)
