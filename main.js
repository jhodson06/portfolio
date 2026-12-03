const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");
const themeToggle = document.querySelector(".theme-toggle");
const root = document.documentElement;
const savedTheme = localStorage.getItem("portfolio-theme") || "dark";
let refreshBgColors = null;
let refreshIkColors = null;

function setTheme(theme) {
  root.dataset.theme = theme;
  if (refreshBgColors) {
    refreshBgColors();
  }
  if (refreshIkColors) {
    refreshIkColors();
  }

  if (!themeToggle) {
    return;
  }

  const isDark = theme === "dark";
  themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  themeToggle.innerHTML = `<i data-lucide="${isDark ? "sun" : "moon"}"></i>`;

  if (window.lucide) {
    window.lucide.createIcons();
  }

  if (window.portfolioChart) {
    const gridColor = isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)";
    const textColor = isDark ? "rgba(255, 255, 255, 0.5)" : "rgba(0, 0, 0, 0.5)";
    const accentColor = getComputedStyle(root).getPropertyValue("--accent").trim() || "#22c55e";
    const snpColor = getComputedStyle(root).getPropertyValue("--snp").trim() || (isDark ? "#6ea8fe" : "#2563eb");

    window.portfolioChart.data.datasets[0].borderColor = accentColor;
    window.portfolioChart.data.datasets[0].pointBackgroundColor = accentColor;
    if (window.portfolioChart.data.datasets[1]) {
      window.portfolioChart.data.datasets[1].borderColor = snpColor;
      window.portfolioChart.data.datasets[1].pointBackgroundColor = snpColor;
    }
    window.portfolioChart.options.scales.x.ticks.color = textColor;
    window.portfolioChart.options.scales.y.grid.color = gridColor;
    window.portfolioChart.options.scales.y.ticks.color = textColor;
    window.portfolioChart.update();
  }
}

// Canvas Background Animation (Digital Rain / Tech Lines)
const bgCanvas = document.getElementById("bg-canvas");
if (bgCanvas) {
  const ctx = bgCanvas.getContext("2d");
  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width, height;


  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    bgCanvas.width = width;
    bgCanvas.height = height;
  }
  
  window.addEventListener("resize", resize);
  resize();

  let techLines = [];
  let techColors = [];

  class TechLine {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : -100;
      this.length = Math.random() * 80 + 60;
      this.speed = Math.random() * 2.0 + 0.5;
      this.thickness = Math.random() * 1.25 + 0.75;
      this.opacity = Math.random() * 0.35 + 0.30;
      
      if (techColors.length === 0) {
        techColors = [
          getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#ffffff',
          getComputedStyle(document.documentElement).getPropertyValue('--steel').trim() || '#ffffff'
        ];
      }
      this.colorCache = techColors[Math.floor(Math.random() * techColors.length)];
    }

    draw(dt) {
      const colorVal = this.colorCache || '#ffffff';
      
      this.y += this.speed * dt;
      if (this.y - this.length > height) {
        this.reset();
      }

      const grad = ctx.createLinearGradient(this.x, this.y - this.length, this.x, this.y);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      
      ctx.globalAlpha = this.opacity;
      grad.addColorStop(1, colorVal);
      
      ctx.beginPath();
      ctx.strokeStyle = grad;
      ctx.lineWidth = this.thickness;
      ctx.moveTo(this.x, this.y - this.length);
      ctx.lineTo(this.x, this.y);
      ctx.stroke();
      ctx.globalAlpha = 1.0;
    }
  }

  const techLineCount = width < 768 ? 30 : 80;
  for (let i = 0; i < techLineCount; i++) {
    techLines.push(new TechLine());
  }

  let flowTime = 0;
  let flowColors = [];
  let flowLines = [];

  function getFlowAngle(x, y, t) {
    const scale = 0.002;
    const a1 = Math.sin(x * scale + t) * Math.cos(y * scale + t);
    const a2 = Math.sin(y * scale * 1.5 - t * 0.5) * Math.cos(x * scale * 1.5 + t * 0.5);
    return (a1 + a2) * Math.PI;
  }

  class FlowLine {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.history = [];
      this.trailDuration = Math.random() * 42 + 22;
      this.speed = Math.random() * 1.0 + 0.5;
      this.life = 0;
      this.maxLife = Math.random() * 200 + 140;
      
      if (flowColors.length === 0) {
        flowColors = [
          getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#146c5c',
          getComputedStyle(document.documentElement).getPropertyValue('--steel').trim() || '#31526b',
          getComputedStyle(document.documentElement).getPropertyValue('--accent-dark').trim() || '#0e4a3f'
        ];
      }
      this.color = flowColors[Math.floor(Math.random() * flowColors.length)];
    }
    draw(t, dt) {
      this.history.push({ x: this.x, y: this.y, t: this.life });
      while (
        this.history.length > 1 &&
        (this.life - this.history[0].t > this.trailDuration || this.history.length > 300)
      ) {
        this.history.shift();
      }
      
      const angle = getFlowAngle(this.x, this.y, t);
      this.x += Math.cos(angle) * this.speed * dt;
      this.y += Math.sin(angle) * this.speed * dt;
      
      if (this.history.length > 1) {
        ctx.beginPath();
        ctx.moveTo(this.history[0].x, this.history[0].y);
        for (let i = 1; i < this.history.length; i++) {
          ctx.lineTo(this.history[i].x, this.history[i].y);
        }
        
        const fade = Math.sin((this.life / this.maxLife) * Math.PI);
        ctx.globalAlpha = fade * 0.45;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      
      this.life += dt;
      if (this.life >= this.maxLife || this.x < 0 || this.x > width || this.y < 0 || this.y > height) {
        this.reset();
      }
    }
  }

  const flowLineCount = width < 768 ? 60 : 180;
  for (let i = 0; i < flowLineCount; i++) {
    flowLines.push(new FlowLine());
  }

  refreshBgColors = () => {
    const cs = getComputedStyle(document.documentElement);
    const accent = cs.getPropertyValue('--accent').trim();
    const steel = cs.getPropertyValue('--steel').trim();
    const accentDark = cs.getPropertyValue('--accent-dark').trim();
    techColors = [accent || '#8fd7c4', steel || '#7fa6bf'];
    flowColors = [accent || '#146c5c', steel || '#31526b', accentDark || '#0e4a3f'];
    techLines.forEach(l => {
      l.colorCache = techColors[Math.floor(Math.random() * techColors.length)];
    });
    flowLines.forEach(l => {
      l.color = flowColors[Math.floor(Math.random() * flowColors.length)];
    });
  };

  function drawFlowField(dt) {
    flowTime += 0.003 * dt;
    flowLines.forEach(line => line.draw(flowTime, dt));
  }

  let lastTimestamp = null;
  function animate(timestamp) {
    if (lastTimestamp === null) {
      lastTimestamp = timestamp;
    }
    // Normalize speed to a consistent 60fps baseline regardless of 60/120/144/240Hz display refresh rate.
    // Clamp dt so returning from a background tab never causes huge position jumps.
    const dt = Math.min((timestamp - lastTimestamp) / 16.6667, 2.5);
    lastTimestamp = timestamp;

    ctx.clearRect(0, 0, width, height);
    
    if (document.documentElement.dataset.theme === "light") {
      drawFlowField(dt);
    } else {
      techLines.forEach(line => line.draw(dt));
    }
    
    requestAnimationFrame(animate);
  }
  
  // Defer animation until after initial page load and paint to improve PageSpeed
  if (!prefersReducedMotion) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        refreshBgColors();
        requestAnimationFrame(animate);
      }, 100);
    });
  }
}

setTheme(savedTheme);

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      siteNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("portfolio-theme", nextTheme);
    setTheme(nextTheme);
  });
}

window.addEventListener("load", () => {
  if (window.lucide) {
    window.lucide.createIcons();
    setTheme(root.dataset.theme || savedTheme);
  }
});

// Portfolio Widget Logic
const portfolioWidget = document.getElementById("portfolio-widget");
if (portfolioWidget) {
  Promise.all([
    fetch("portfolio.json").then(res => {
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    }),
    new Promise(resolve => {
      if (window.Chart) return resolve();
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/chart.js";
      script.onload = resolve;
      document.head.appendChild(script);
    })
  ])
    .then(([data]) => {
      const equityFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
      const compactCurrency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
      const currentEquity = parseFloat(data.equity);
      const lastEquity = parseFloat(data.last_equity);
      const initialEquity = (data.history && data.history.length > 0) ? parseFloat(data.history[0].equity) : 50000;

      const totalChange = currentEquity - initialEquity;
      const totalPct = (totalChange / initialEquity) * 100;
      const totalColor = totalChange >= 0 ? "var(--accent)" : "#f85149";
      const totalSign = totalChange >= 0 ? "+" : "";

      const change = currentEquity - lastEquity;
      const changePct = lastEquity ? (change / lastEquity) * 100 : 0;
      const todayColor = change >= 0 ? "var(--accent)" : "#f85149";
      const todaySign = change >= 0 ? "+" : "";

      document.getElementById("portfolio-equity").innerText = equityFormatter.format(currentEquity);

      const plElement = document.getElementById("portfolio-pl");
      plElement.style.color = "";
      if (Math.abs(change) < 0.01) {
        plElement.innerHTML =
          `<b style="color:${totalColor};font-weight:700;">${totalSign}${totalPct.toFixed(2)}% All-Time</b> ` +
          `<b style="color:var(--muted);font-weight:500;">(${totalSign}${compactCurrency.format(totalChange)})</b>`;
      } else {
        plElement.innerHTML =
          `<b style="color:${totalColor};font-weight:700;">${totalSign}${totalPct.toFixed(2)}% All-Time</b> ` +
          `<b style="color:var(--muted);font-weight:500;">(${totalSign}${compactCurrency.format(totalChange)}) · </b>` +
          `<b style="color:${todayColor};font-weight:600;">${todaySign}${changePct.toFixed(2)}% Today</b>`;
      }

      if (data.last_updated) {
        const date = new Date(data.last_updated);
        const timestampElement = document.getElementById("portfolio-timestamp");
        if (timestampElement) {
          timestampElement.innerText = `Last updated: ${date.toLocaleString([], {month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'})}`;
        }
      }

      portfolioWidget.style.display = "flex";

      // Chart.js rendering
      const canvas = document.getElementById("portfolio-chart");
      if (canvas && window.Chart && data.history && data.history.length > 0) {
        const ctx = canvas.getContext("2d");
        const isDark = root.dataset.theme === "dark" || (!root.dataset.theme && savedTheme === "dark");
        const gridColor = isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.05)";
        const textColor = isDark ? "rgba(255, 255, 255, 0.5)" : "rgba(0, 0, 0, 0.5)";
        const accentColor = getComputedStyle(root).getPropertyValue("--accent").trim() || "#22c55e";
        const snpColor = getComputedStyle(root).getPropertyValue("--snp").trim() || (isDark ? "#6ea8fe" : "#2563eb");

        const labels = data.history.map(point => {
          const date = new Date(point.timestamp * 1000);
          return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        });
        const chartData = data.history.map(point => point.equity);

        // Build the chart immediately with portfolio data, then layer in S&P 500
        window.portfolioChart = new Chart(ctx, {
          type: 'line',
          data: {
            labels: labels,
            datasets: [
              {
                label: 'My Portfolio',
                data: chartData,
                borderColor: accentColor,
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 4,
                pointBackgroundColor: accentColor,
                fill: false,
                tension: 0.1,
                order: 1
              },
              {
                label: 'S&P 500',
                data: new Array(chartData.length).fill(null), // placeholder until fetched
                borderColor: snpColor,
                borderWidth: 1.5,
                borderDash: [5, 4],
                pointRadius: 0,
                pointHoverRadius: 4,
                pointBackgroundColor: snpColor,
                fill: false,
                tension: 0.1,
                spanGaps: true,
                order: 2
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
              mode: 'index',
              intersect: false,
            },
            plugins: {
              legend: {
                display: false
              },
              tooltip: {
                backgroundColor: isDark ? 'rgba(0,0,0,0.85)' : 'rgba(255,255,255,0.9)',
                titleColor: isDark ? '#fff' : '#000',
                bodyColor: isDark ? 'rgba(255,255,255,0.75)' : 'rgba(0,0,0,0.75)',
                borderColor: gridColor,
                borderWidth: 1,
                callbacks: {
                  label: (context) => {
                    const val = context.parsed.y;
                    if (val == null) return null;
                    return `${context.dataset.label}: ${equityFormatter.format(val)}`;
                  }
                }
              }
            },
            scales: {
              x: {
                grid: { display: false, drawBorder: false },
                ticks: {
                  color: textColor,
                  maxRotation: 0,
                  maxTicksLimit: 5
                }
              },
              y: {
                grid: { color: gridColor, drawBorder: false },
                ticks: {
                  color: textColor,
                  callback: (value) => '$' + (value / 1000).toFixed(0) + 'k'
                }
              }
            }
          }
        });

        // Overlay S&P 500 benchmark from pre-computed snp_history in portfolio.json
        if (data.snp_history && data.snp_history.length > 0) {
          // Build a lookup: midnight-UTC timestamp -> scaled equity
          const snpByTs = {};
          data.snp_history.forEach(p => { snpByTs[p.timestamp] = p.equity; });

          // For each portfolio label, find the closest S&P date (normalise to midnight UTC)
          const snpScaled = data.history.map(point => {
            // Portfolio timestamps are at 20:00 UTC; S&P ones are at 00:00 UTC same calendar day
            const dayMidnight = point.timestamp - (point.timestamp % 86400);
            return snpByTs[dayMidnight] ?? null;
          });

          window.portfolioChart.data.datasets[1].data = snpScaled;
          window.portfolioChart.update();
        }

      } else if (canvas) {
        // If history is empty, hide the canvas container
        canvas.parentElement.style.display = "none";
      }
    })
    .catch(err => {
      console.error("Portfolio widget error:", err);
    });
}

// Interactive Hero 3-DOF Robotic Arm (Inverse Kinematics)
(function initHeroIkArm() {
  const canvas = document.getElementById("hero-ik-canvas");
  if (!canvas) {
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  const wrap = canvas.parentElement;
  const modeLabel = document.getElementById("ik-mode-label");
  const demoBtn = document.getElementById("ik-demo-btn");
  const gripBtn = document.getElementById("ik-grip-btn");
  const j1El = document.getElementById("ik-j1");
  const j2El = document.getElementById("ik-j2");
  const j3El = document.getElementById("ik-j3");
  const xyEl = document.getElementById("ik-xy");

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function wrapAngle(a) {
    let x = a;
    while (x > Math.PI) x -= Math.PI * 2;
    while (x < -Math.PI) x += Math.PI * 2;
    return x;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(t) {
    const c = clamp(t, 0, 1);
    return c * c * (3 - 2 * c);
  }

  function formatDeg(rad) {
    const deg = Math.round((rad * 180) / Math.PI);
    return (deg >= 0 ? "+" : "") + deg + "\u00B0";
  }

  function readPalette() {
    const isLight = root.dataset.theme === "light";
    const cs = getComputedStyle(root);
    const accent = cs.getPropertyValue("--accent").trim() || (isLight ? "#146c5c" : "#8fd7c4");
    const accentDark = cs.getPropertyValue("--accent-dark").trim() || (isLight ? "#0e4a3f" : "#c2f1e4");
    const steel = cs.getPropertyValue("--steel").trim() || (isLight ? "#31526b" : "#7fa6bf");
    const gold = cs.getPropertyValue("--gold").trim() || "#d28e31";
    const ink = cs.getPropertyValue("--ink").trim() || (isLight ? "#17201b" : "#f4f7ef");
    const muted = cs.getPropertyValue("--muted").trim() || (isLight ? "#5c665f" : "#b9bdc2");
    const line = cs.getPropertyValue("--line").trim() || (isLight ? "#d8ddd4" : "#34383d");

    if (isLight) {
      return {
        isLight: true,
        bgGlow: "rgba(20, 108, 92, 0.045)",
        bgGlowFade: "rgba(20, 108, 92, 0)",
        gridMinor: "rgba(20, 108, 92, 0.08)",
        gridMajor: "rgba(20, 108, 92, 0.15)",
        gridFade: "rgba(20, 108, 92, 0)",
        axis: "rgba(20, 108, 92, 0.20)",
        benchFill: "rgba(20, 108, 92, 0.025)",
        benchHatch: "rgba(20, 108, 92, 0.16)",
        reachOuter: "rgba(20, 108, 92, 0.24)",
        reachInner: "rgba(49, 82, 107, 0.18)",
        linkTop: "#2f3c37",
        linkBottom: "#1d2623",
        linkPocket: "#171f1c",
        linkStroke: accent,
        pedestalTop: "#36443f",
        pedestalBottom: "#222c28",
        hubOuter: "#26312d",
        hubInner: steel,
        jawBody: "#2d3935",
        puckFill: "#dfe6dd",
        puckInner: "#b8c4b8",
        shadow: "rgba(23, 32, 27, 0.18)",
        accent,
        accentDark,
        steel,
        gold,
        ink,
        muted,
        line
      };
    }

    return {
      isLight: false,
      bgGlow: "rgba(143, 215, 196, 0.055)",
      bgGlowFade: "rgba(143, 215, 196, 0)",
      gridMinor: "rgba(143, 215, 196, 0.06)",
      gridMajor: "rgba(143, 215, 196, 0.12)",
      gridFade: "rgba(143, 215, 196, 0)",
      axis: "rgba(143, 215, 196, 0.19)",
      benchFill: "rgba(255, 255, 255, 0.015)",
      benchHatch: "rgba(143, 215, 196, 0.14)",
      reachOuter: "rgba(143, 215, 196, 0.20)",
      reachInner: "rgba(127, 166, 191, 0.15)",
      linkTop: "#2b323a",
      linkBottom: "#1b2026",
      linkPocket: "#13171b",
      linkStroke: accent,
      pedestalTop: "#2f3740",
      pedestalBottom: "#1b2026",
      hubOuter: "#21272e",
      hubInner: steel,
      jawBody: "#333b44",
      puckFill: "#c8d2dc",
      puckInner: "#788592",
      shadow: "rgba(0, 0, 0, 0.42)",
      accent,
      accentDark,
      steel,
      gold,
      ink,
      muted,
      line
    };
  }

  let palette = readPalette();

  // Viewport & kinematic geometry (world coords: +x right, +y up relative to shoulder hub)
  let W = 600;
  let H = 400;
  let baseX = 264;
  let baseY = 370;
  let benchY = 386;
  let tableY = -16;
  let maxReach = 240;
  let minReach = 30;
  let L1 = 109;
  let L2 = 90;
  let L3 = 41;
  let mmPerPx = 420 / 240;
  let flangeHalf = 30;
  let itemHalf = 10;
  let itemRestY = -6;
  let stations = [
    { id: "C", label: "STN C", x: -144, y: -6 },
    { id: "A", label: "STN A", x: 100, y: -6 },
    { id: "B", label: "STN B", x: 187, y: -6 }
  ];

  // Mode & interactive state
  let autoEnabled = true;
  let tracking = false;
  let idleResumeTimer = null;
  let pointerRaw = null; // world coords if cursor outside reach or inside
  let targetPos = { x: 140, y: 120 };
  let desiredPhi = null;
  let preferredElbow = -1; // -1: right elbow-up, +1: left elbow-up
  let clampedFeedback = { active: false, x: 0, y: 0, rawX: 0, rawY: 0 };

  // Actuator state
  const cur = { q1: 1.12, q2: -0.9, q3: -1.1, grip: 1 };
  let targetGrip = 1;
  let gripPulse = 0;

  // Dual machined workpieces: round puck + square block
  const items = [
    { id: "puck", shape: "circle", x: 100, y: -6, vy: 0, angle: 0, held: false },
    { id: "block", shape: "square", x: -144, y: -6, vy: 0, angle: 0, held: true }
  ];

  // Trail buffer (in world coordinates)
  const trail = [];
  const MAX_TRAIL = 38;

  // Pick-and-place autonomous demo state machine
  // Phases: 0 transit & hover src, 1 descend src, 2 close & latch, 3 carry arc, 4 descend dst, 5 open & release, 6 retract dst
  let demoItemIdx = 1;
  let demoDstIdx = 2;
  let demoStartPos = { x: -144, y: 50 };
  let demoSrcPos = { x: -144, y: -6 };
  let demoPhase = 3;
  let demoT = 0.64;

  function updateGeometry(preserveState = true) {
    const prevReach = maxReach || 1;
    W = Math.max(240, wrap.clientWidth || 600);
    H = Math.max(200, wrap.clientHeight || 400);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    baseX = W * 0.44;
    benchY = H - 16;
    baseY = benchY - 18;
    tableY = baseY - benchY; // negative y below shoulder origin

    const topSafe = 50;
    const availH = Math.max(100, baseY - topSafe);
    const availRight = Math.max(110, W - baseX - 24);
    const availLeft = Math.max(96, baseX - 24);

    maxReach = Math.min(availH * 0.91, availRight * 0.92, availLeft / 0.72);
    L1 = maxReach * 0.455;
    L2 = maxReach * 0.375;
    L3 = maxReach * 0.17;
    minReach = Math.abs(L1 - L2) + 12;
    mmPerPx = 420 / maxReach;

    flangeHalf = clamp(maxReach * 0.125, 22, 34);
    itemHalf = clamp(maxReach * 0.042, 7.5, 11.5);
    itemRestY = tableY + itemHalf;
    stations = [
      { id: "C", label: "STN C", x: -maxReach * 0.60, y: itemRestY },
      { id: "A", label: "STN A", x: maxReach * 0.42, y: itemRestY },
      { id: "B", label: "STN B", x: maxReach * 0.78, y: itemRestY }
    ];

    if (preserveState && prevReach > 1) {
      const ratio = maxReach / prevReach;
      for (const it of items) {
        it.x *= ratio;
        it.y = it.held ? it.y * ratio : itemRestY;
      }
      targetPos.x *= ratio;
      targetPos.y *= ratio;
      demoStartPos.x *= ratio;
      demoStartPos.y *= ratio;
      demoSrcPos.x *= ratio;
      demoSrcPos.y = itemRestY;
      for (let i = 0; i < trail.length; i++) {
        trail[i].x *= ratio;
        trail[i].y *= ratio;
      }
    }
  }

  function toScreen(wx, wy) {
    return { x: baseX + wx, y: baseY - wy };
  }

  function toWorld(sx, sy) {
    return { x: sx - baseX, y: baseY - sy };
  }

  function computeFK(q1, q2, q3) {
    const j1 = { x: 0, y: 0 };
    const j2 = { x: L1 * Math.cos(q1), y: L1 * Math.sin(q1) };
    const a12 = q1 + q2;
    const j3 = { x: j2.x + L2 * Math.cos(a12), y: j2.y + L2 * Math.sin(a12) };
    const phi = a12 + q3;
    const tcp = { x: j3.x + L3 * Math.cos(phi), y: j3.y + L3 * Math.sin(phi) };
    return { j1, j2, j3, tcp, phi };
  }

  function solveIK(txIn, tyIn, forcedPhi) {
    const tx = txIn;
    const ty = Math.max(tyIn, tableY + itemHalf + 1);

    let phi;
    if (typeof forcedPhi === "number") {
      phi = forcedPhi;
    } else {
      const radial = Math.atan2(ty, tx);
      // Smoothly angle parallel jaws downward as TCP lowers over left or right workbench
      const sideWeight = smoothstep((Math.abs(tx) - maxReach * 0.16) / (maxReach * 0.22));
      const lowWeight = 1 - smoothstep((ty - (tableY + 26)) / (maxReach * 0.34));
      const pitchBlend = sideWeight * lowWeight * 0.85;
      phi = lerp(radial, -Math.PI / 2, pitchBlend);
    }

    let wx = tx - L3 * Math.cos(phi);
    let wy = ty - L3 * Math.sin(phi);
    const maxWrist = (L1 + L2) * 0.992;
    const minWrist = Math.abs(L1 - L2) + 8;
    const dRaw = Math.hypot(wx, wy);
    let wasClamped = false;

    if (dRaw > maxWrist) {
      const s = maxWrist / dRaw;
      wx *= s;
      wy *= s;
      wasClamped = true;
    } else if (dRaw < minWrist) {
      const s = dRaw > 1e-4 ? minWrist / dRaw : 1;
      wx = dRaw > 1e-4 ? wx * s : minWrist;
      wy = dRaw > 1e-4 ? wy * s : 0;
      wasClamped = true;
    }

    const d = Math.hypot(wx, wy);
    const cosQ2 = clamp((d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1);
    const q2Abs = Math.acos(cosQ2);

    // Hysteresis prevents rapid elbow flip near center vertical axis
    if (wx > 10) preferredElbow = -1;
    else if (wx < -10) preferredElbow = 1;

    // Branch A: q2 < 0 (elbow up on right side)
    const q2A = -q2Abs;
    const k1A = L1 + L2 * Math.cos(q2A);
    const k2A = L2 * Math.sin(q2A);
    const q1A = Math.atan2(wy, wx) - Math.atan2(k2A, k1A);
    const elbowYA = L1 * Math.sin(q1A);

    // Branch B: q2 > 0 (elbow up on left side)
    const q2B = q2Abs;
    const k1B = L1 + L2 * Math.cos(q2B);
    const k2B = L2 * Math.sin(q2B);
    const q1B = Math.atan2(wy, wx) - Math.atan2(k2B, k1B);
    const elbowYB = L1 * Math.sin(q1B);

    let q1 = q1A;
    let q2 = q2A;
    const floorClear = tableY + 18;
    if (preferredElbow > 0) {
      if (elbowYB >= floorClear || elbowYB >= elbowYA) {
        q1 = q1B;
        q2 = q2B;
      }
    } else if (elbowYA < floorClear && elbowYB > elbowYA) {
      q1 = q1B;
      q2 = q2B;
    }

    const q3 = wrapAngle(phi - (q1 + q2));
    const solvedEndX = wx + L3 * Math.cos(phi);
    const solvedEndY = wy + L3 * Math.sin(phi);

    return {
      q1,
      q2,
      q3,
      clamped: wasClamped,
      clampedX: solvedEndX,
      clampedY: solvedEndY
    };
  }

  function findEmptyStationIdx(movingItemIdx) {
    const moving = items[movingItemIdx];
    const other = items[1 - movingItemIdx];
    let bestIdx = 0;
    let bestScore = -1;
    for (let i = 0; i < stations.length; i++) {
      const dOther = Math.abs(stations[i].x - other.x);
      const dMoving = moving.held ? Infinity : Math.abs(stations[i].x - moving.x);
      const score = Math.min(dOther, dMoving);
      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function getPhaseDuration(phase) {
    if (phase === 0) {
      const dx = Math.abs(demoSrcPos.x - demoStartPos.x);
      return clamp(0.55 + (dx / maxReach) * 0.55, 0.55, 1.25);
    }
    if (phase === 3) {
      const dst = stations[demoDstIdx];
      const dx = Math.abs(dst.x - demoSrcPos.x);
      return clamp(0.85 + (dx / maxReach) * 0.55, 0.85, 1.55);
    }
    if (phase === 1 || phase === 4) return 0.38;
    if (phase === 2 || phase === 5) return 0.30;
    return 0.34;
  }

  function evalDemoPose(phase, u) {
    const src = demoSrcPos;
    const dst = stations[demoDstIdx];
    const hoverH = maxReach * 0.22;
    const s = smoothstep(u);

    if (phase === 0) {
      // Transit from previous pose to hover above source item, arcing over center if crossing sides
      const crossCenter = demoStartPos.x * src.x < 0;
      const lift = Math.sin(Math.PI * s);
      const peakLift = crossCenter ? maxReach * 0.54 : maxReach * 0.22;
      const startPhi = Math.abs(demoStartPos.y - itemRestY) < hoverH * 1.1 ? -Math.PI * 0.45 : -Math.PI / 2;
      return {
        x: lerp(demoStartPos.x, src.x, s),
        y: lerp(demoStartPos.y, src.y + hoverH, s) + peakLift * lift,
        phi: lerp(startPhi, -Math.PI / 2, s),
        grip: 0
      };
    }
    if (phase === 1) {
      // Descend straight down onto source item
      return {
        x: src.x,
        y: lerp(src.y + hoverH, src.y, s),
        phi: -Math.PI / 2,
        grip: 0
      };
    }
    if (phase === 2) {
      // Close pneumatic jaws on item
      return {
        x: src.x,
        y: src.y,
        phi: -Math.PI / 2,
        grip: 1
      };
    }
    if (phase === 3) {
      // Smooth carry arc over workspace (higher crest when crossing over base)
      const crossCenter = src.x * dst.x < 0;
      const peakY = crossCenter ? maxReach * 0.60 : maxReach * 0.42;
      const x = lerp(src.x, dst.x, s);
      const lift = Math.sin(Math.PI * s);
      const y = lerp(src.y, dst.y + hoverH * 0.85, s) + peakY * lift;
      const tiltDir = dst.x >= src.x ? 1 : -1;
      const phi = -Math.PI / 2 + tiltDir * 0.32 * lift;
      return { x, y, phi, grip: 1 };
    }
    if (phase === 4) {
      // Descend onto destination station
      return {
        x: dst.x,
        y: lerp(dst.y + hoverH * 0.85, dst.y, s),
        phi: -Math.PI / 2,
        grip: 1
      };
    }
    if (phase === 5) {
      // Open gripper & release item
      return {
        x: dst.x,
        y: dst.y,
        phi: -Math.PI / 2,
        grip: 0
      };
    }
    // Phase 6: clean vertical retract above destination station
    return {
      x: dst.x,
      y: lerp(dst.y, dst.y + hoverH, s),
      phi: -Math.PI / 2,
      grip: 0
    };
  }

  function syncButtons() {
    if (demoBtn) {
      demoBtn.classList.toggle("is-active", autoEnabled && !tracking);
      demoBtn.setAttribute("aria-pressed", String(autoEnabled && !tracking));
    }
    if (gripBtn) {
      const closed = targetGrip > 0.5;
      gripBtn.classList.toggle("is-active", closed);
      gripBtn.setAttribute("aria-pressed", String(closed));
    }
    if (modeLabel) {
      modeLabel.textContent = tracking
        ? "LIVE IK \u00B7 TRACKING"
        : autoEnabled
        ? "LIVE IK \u00B7 AUTO"
        : "LIVE IK \u00B7 HOLD";
    }
  }

  function seedInitialShowcasePose() {
    // Square block mid-arc from STN C -> STN B; round puck waiting at STN A
    demoItemIdx = 1;
    demoSrcPos = { x: stations[0].x, y: itemRestY };
    demoStartPos = { x: stations[0].x, y: itemRestY + maxReach * 0.22 };
    demoDstIdx = 2;
    demoPhase = 3;
    demoT = 0.64;

    const pose = evalDemoPose(demoPhase, demoT);
    targetPos.x = pose.x;
    targetPos.y = pose.y;
    desiredPhi = pose.phi;
    targetGrip = pose.grip;
    cur.grip = 1;
    preferredElbow = pose.x < 0 ? 1 : -1;

    const sol = solveIK(pose.x, pose.y, pose.phi);
    cur.q1 = sol.q1;
    cur.q2 = sol.q2;
    cur.q3 = sol.q3;

    const fk = computeFK(cur.q1, cur.q2, cur.q3);
    items[0].x = stations[1].x;
    items[0].y = itemRestY;
    items[0].vy = 0;
    items[0].angle = 0;
    items[0].held = false;

    items[1].x = fk.tcp.x;
    items[1].y = fk.tcp.y;
    items[1].vy = 0;
    items[1].angle = wrapAngle(fk.phi + Math.PI / 2);
    items[1].held = true;

    trail.length = 0;
    for (let i = 24; i >= 0; i--) {
      const sampleU = Math.max(0.05, demoT - i * 0.022);
      const sample = evalDemoPose(demoPhase, sampleU);
      trail.push({ x: sample.x, y: sample.y });
    }
    syncButtons();
  }

  function getHeldItem() {
    for (const it of items) {
      if (it.held) return it;
    }
    return null;
  }

  function setGripState(closed) {
    const next = closed ? 1 : 0;
    if (next !== targetGrip) {
      gripPulse = 1;
    }
    targetGrip = next;

    const fk = computeFK(cur.q1, cur.q2, cur.q3);
    if (closed) {
      let bestItem = null;
      let bestDist = Math.max(28, itemHalf * 2.6);
      for (const it of items) {
        if (it.held) continue;
        const d = Math.hypot(fk.tcp.x - it.x, fk.tcp.y - it.y);
        if (d <= bestDist) {
          bestDist = d;
          bestItem = it;
        }
      }
      if (bestItem) {
        bestItem.held = true;
        bestItem.vy = 0;
      }
    } else {
      for (const it of items) {
        if (it.held) {
          it.held = false;
          it.vy = 0;
        }
      }
    }
    syncButtons();
  }

  function toggleGrip() {
    setGripState(targetGrip < 0.5);
  }

  function updateTelemetryDom(fk) {
    if (j1El) j1El.textContent = formatDeg(cur.q1);
    if (j2El) j2El.textContent = formatDeg(cur.q2);
    if (j3El) j3El.textContent = formatDeg(cur.q3);
    if (xyEl) {
      const xMm = Math.round(fk.tcp.x * mmPerPx);
      const yMm = Math.round((fk.tcp.y - tableY) * mmPerPx);
      xyEl.textContent = `${xMm}, ${yMm} mm`;
    }
  }

  // Drawing primitives
  function drawTaperedLink(p1, p2, w1, w2) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;
    const ang = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(p1.x, p1.y);
    ctx.rotate(ang);

    const r1 = w1 * 0.5;
    const r2 = w2 * 0.5;

    // Soft drop shadow
    ctx.save();
    ctx.translate(0, 4);
    ctx.beginPath();
    ctx.moveTo(0, -r1);
    ctx.lineTo(len, -r2);
    ctx.arc(len, 0, r2, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(0, r1);
    ctx.arc(0, 0, r1, Math.PI / 2, -Math.PI / 2);
    ctx.closePath();
    ctx.fillStyle = palette.shadow;
    ctx.fill();
    ctx.restore();

    // Metallic body gradient
    const grad = ctx.createLinearGradient(0, -r1, 0, r1);
    grad.addColorStop(0, palette.linkTop);
    grad.addColorStop(1, palette.linkBottom);

    ctx.beginPath();
    ctx.moveTo(0, -r1);
    ctx.lineTo(len, -r2);
    ctx.arc(len, 0, r2, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(0, r1);
    ctx.arc(0, 0, r1, Math.PI / 2, -Math.PI / 2);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = palette.linkStroke;
    ctx.stroke();

    // Machined lightening pocket + conduit line
    if (len > r1 + r2 + 16) {
      const insetStart = r1 * 1.05;
      const insetEnd = len - r2 * 1.05;
      const pr1 = r1 * 0.42;
      const pr2 = r2 * 0.42;
      ctx.beginPath();
      ctx.moveTo(insetStart, -pr1);
      ctx.lineTo(insetEnd, -pr2);
      ctx.arc(insetEnd, 0, pr2, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(insetStart, pr1);
      ctx.arc(insetStart, 0, pr1, Math.PI / 2, -Math.PI / 2);
      ctx.closePath();
      ctx.fillStyle = palette.linkPocket;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = palette.gridMajor;
      ctx.stroke();

      // Center axis rib
      ctx.beginPath();
      ctx.moveTo(insetStart + 4, 0);
      ctx.lineTo(insetEnd - 4, 0);
      ctx.strokeStyle = palette.steel;
      ctx.globalAlpha = 0.35;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function drawJointHub(pos, radius, bolts) {
    ctx.save();
    ctx.translate(pos.x, pos.y);

    // Outer housing
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = palette.hubOuter;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = palette.accent;
    ctx.stroke();

    // Bearing race ring
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.66, 0, Math.PI * 2);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = palette.hubInner;
    ctx.stroke();

    // Radial flange bolts
    if (bolts > 0) {
      const boltOrbit = radius * 0.82;
      ctx.fillStyle = palette.muted;
      for (let i = 0; i < bolts; i++) {
        const a = (i / bolts) * Math.PI * 2 + 0.35;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * boltOrbit, Math.sin(a) * boltOrbit, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Center axle cap
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.32, 0, Math.PI * 2);
    ctx.fillStyle = palette.gold;
    ctx.fill();

    ctx.restore();
  }

  function drawBasePedestal(shoulderScreen) {
    const bx = shoulderScreen.x;
    const by = shoulderScreen.y;
    const colH = benchY - by;
    const topHalf = clamp(flangeHalf * 0.48, 12, 16);
    const botHalf = clamp(flangeHalf * 0.72, 17, 25);

    // Shadow
    ctx.save();
    ctx.fillStyle = palette.shadow;
    ctx.beginPath();
    ctx.ellipse(bx, benchY + 2, flangeHalf + 4, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Tapered base column
    const colGrad = ctx.createLinearGradient(bx - botHalf, by, bx + botHalf, by);
    colGrad.addColorStop(0, palette.pedestalBottom);
    colGrad.addColorStop(0.5, palette.pedestalTop);
    colGrad.addColorStop(1, palette.pedestalBottom);

    ctx.beginPath();
    ctx.moveTo(bx - topHalf, by);
    ctx.lineTo(bx + topHalf, by);
    ctx.lineTo(bx + botHalf, benchY - 5);
    ctx.lineTo(bx - botHalf, benchY - 5);
    ctx.closePath();
    ctx.fillStyle = colGrad;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = palette.steel;
    ctx.stroke();

    // Horizontal accent datum groove on pedestal
    ctx.beginPath();
    ctx.moveTo(bx - lerp(topHalf, botHalf, 0.45), by + colH * 0.42);
    ctx.lineTo(bx + lerp(topHalf, botHalf, 0.45), by + colH * 0.42);
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Bolted mounting flange plate
    ctx.beginPath();
    ctx.roundRect(bx - flangeHalf, benchY - 6, flangeHalf * 2, 6, 2);
    ctx.fillStyle = palette.pedestalTop;
    ctx.fill();
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Flange anchor bolts
    ctx.fillStyle = palette.gold;
    for (const offset of [-flangeHalf + 6, flangeHalf - 6]) {
      ctx.beginPath();
      ctx.arc(bx + offset, benchY - 3, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawGripper(j3Screen, tcpScreen) {
    const dx = tcpScreen.x - j3Screen.x;
    const dy = tcpScreen.y - j3Screen.y;
    const ang = Math.atan2(dy, dx);
    const len = Math.hypot(dx, dy);

    const bodyLen = clamp(len * 0.56, 15, 26);
    const jawLen = Math.max(11, len - bodyLen + 6);
    const bodyHalfW = 10.5;
    const jawGap = lerp(itemHalf + 7, itemHalf + 0.5, cur.grip);

    ctx.save();
    ctx.translate(j3Screen.x, j3Screen.y);
    ctx.rotate(ang);

    // Pneumatic actuator housing (wrist link)
    const grad = ctx.createLinearGradient(0, -bodyHalfW, 0, bodyHalfW);
    grad.addColorStop(0, palette.linkTop);
    grad.addColorStop(1, palette.linkBottom);
    ctx.beginPath();
    ctx.roundRect(0, -bodyHalfW, bodyLen, bodyHalfW * 2, 4);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = palette.accent;
    ctx.stroke();

    // Linear guide rail detail
    ctx.beginPath();
    ctx.moveTo(bodyLen - 4, -bodyHalfW + 3);
    ctx.lineTo(bodyLen - 4, bodyHalfW - 3);
    ctx.strokeStyle = palette.steel;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Parallel jaws (top & bottom in local frame)
    for (const sign of [-1, 1]) {
      const yInner = sign * jawGap;
      const yOuter = sign * (jawGap + 5.2);
      ctx.beginPath();
      ctx.moveTo(bodyLen - 2, yInner);
      ctx.lineTo(bodyLen + jawLen, yInner);
      ctx.lineTo(bodyLen + jawLen - 2, yOuter);
      ctx.lineTo(bodyLen - 2, yOuter);
      ctx.closePath();
      ctx.fillStyle = palette.jawBody;
      ctx.fill();
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = cur.grip > 0.65 ? palette.gold : palette.steel;
      ctx.stroke();

      // Inner friction pad near TCP
      ctx.beginPath();
      ctx.moveTo(bodyLen + jawLen * 0.42, yInner);
      ctx.lineTo(bodyLen + jawLen - 1, yInner);
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = cur.grip > 0.65 ? palette.gold : palette.accent;
      ctx.stroke();
    }

    // Subtle grip actuation pulse ring around TCP
    if (gripPulse > 0.02) {
      ctx.beginPath();
      ctx.arc(len, 0, itemHalf + (1 - gripPulse) * 16, 0, Math.PI * 2);
      ctx.strokeStyle = palette.gold;
      ctx.globalAlpha = gripPulse * 0.7;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function drawPuck(pos, item) {
    ctx.save();
    ctx.translate(pos.x, pos.y);

    if (!item.held) {
      ctx.beginPath();
      ctx.ellipse(0, itemHalf + 1, itemHalf * 0.95, 2.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = palette.shadow;
      ctx.fill();
    }

    // Machined aluminum cylinder/puck
    const grad = ctx.createRadialGradient(-itemHalf * 0.3, -itemHalf * 0.3, 1, 0, 0, itemHalf);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.45, palette.puckFill);
    grad.addColorStop(1, palette.puckInner);

    ctx.beginPath();
    ctx.arc(0, 0, itemHalf, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = item.held ? palette.gold : palette.accent;
    ctx.stroke();

    // Inner chamfer bore
    ctx.beginPath();
    ctx.arc(0, 0, itemHalf * 0.38, 0, Math.PI * 2);
    ctx.fillStyle = palette.linkPocket;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = palette.steel;
    ctx.stroke();

    ctx.restore();
  }

  function drawSquareBlock(pos, item) {
    const h = itemHalf * 0.96;
    const size = h * 2;

    ctx.save();
    ctx.translate(pos.x, pos.y);

    if (!item.held) {
      ctx.beginPath();
      ctx.ellipse(0, itemHalf + 1, itemHalf, 2.4, 0, 0, Math.PI * 2);
      ctx.fillStyle = palette.shadow;
      ctx.fill();
    }

    ctx.rotate(-item.angle);

    // Anodized titanium/slate billet block
    const grad = ctx.createLinearGradient(-h, -h, h, h);
    grad.addColorStop(0, palette.linkTop);
    grad.addColorStop(0.5, palette.steel);
    grad.addColorStop(1, palette.linkBottom);

    ctx.beginPath();
    ctx.roundRect(-h, -h, size, size, 2.8);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = item.held ? palette.gold : palette.accent;
    ctx.stroke();

    // Recessed inner calibration square + center datum dot
    const ih = h * 0.52;
    ctx.beginPath();
    ctx.roundRect(-ih, -ih, ih * 2, ih * 2, 1.5);
    ctx.fillStyle = palette.linkPocket;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = palette.steel;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = item.held ? palette.gold : palette.accent;
    ctx.fill();

    ctx.restore();
  }

  function drawWorkpiece(item, overridePos) {
    const pos = overridePos || toScreen(item.x, item.y);
    if (item.shape === "square") {
      drawSquareBlock(pos, item);
    } else {
      drawPuck(pos, item);
    }
  }

  function draw() {
    // 1. Transparent clear + delicate radial workspace spotlight
    ctx.clearRect(0, 0, W, H);

    const glowX = baseX + maxReach * 0.08;
    const glowY = baseY - maxReach * 0.36;
    const glowRadius = Math.max(W, H) * 0.64;
    const bgGrad = ctx.createRadialGradient(glowX, glowY, 16, glowX, glowY, glowRadius);
    bgGrad.addColorStop(0, palette.bgGlow);
    bgGrad.addColorStop(1, palette.bgGlowFade);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Radially-feathered batched coordinate grid aligned to shoulder origin
    const gridRadius = Math.max(W, H) * 0.68;
    const minorGrad = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, gridRadius);
    minorGrad.addColorStop(0, palette.gridMinor);
    minorGrad.addColorStop(0.62, palette.gridMinor);
    minorGrad.addColorStop(1, palette.gridFade);

    const majorGrad = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, gridRadius);
    majorGrad.addColorStop(0, palette.gridMajor);
    majorGrad.addColorStop(0.62, palette.gridMajor);
    majorGrad.addColorStop(1, palette.gridFade);

    const step = 28;
    ctx.lineWidth = 1;

    ctx.beginPath();
    for (let x = baseX % step; x < W; x += step) {
      if (Math.round((x - baseX) / step) % 4 !== 0) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, benchY);
      }
    }
    for (let y = baseY % step; y < benchY; y += step) {
      if (Math.round((y - baseY) / step) % 4 !== 0) {
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
      }
    }
    ctx.strokeStyle = minorGrad;
    ctx.stroke();

    ctx.beginPath();
    for (let x = baseX % step; x < W; x += step) {
      if (Math.round((x - baseX) / step) % 4 === 0) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, benchY);
      }
    }
    for (let y = baseY % step; y < benchY; y += step) {
      if (Math.round((y - baseY) / step) % 4 === 0) {
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
      }
    }
    ctx.strokeStyle = majorGrad;
    ctx.stroke();

    // Softly tapered origin crosshairs
    const axisGrad = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, gridRadius);
    axisGrad.addColorStop(0, palette.axis);
    axisGrad.addColorStop(0.62, palette.axis);
    axisGrad.addColorStop(1, palette.gridFade);
    ctx.strokeStyle = axisGrad;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(baseX, 12);
    ctx.lineTo(baseX, benchY);
    ctx.moveTo(12, baseY);
    ctx.lineTo(W - 12, baseY);
    ctx.stroke();
    ctx.setLineDash([]);

    // 3. Reachable workspace boundary arcs
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, benchY);
    ctx.clip();

    ctx.beginPath();
    ctx.arc(baseX, baseY, maxReach, -Math.PI, Math.PI * 0.12);
    ctx.strokeStyle = palette.reachOuter;
    ctx.lineWidth = 1.25;
    ctx.setLineDash([6, 6]);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(baseX, baseY, minReach, -Math.PI, 0);
    ctx.strokeStyle = palette.reachInner;
    ctx.setLineDash([3, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 4. Workbench datum ground & engineering hatch + Station markers
    ctx.fillStyle = palette.benchFill;
    ctx.fillRect(0, benchY, W, H - benchY);

    ctx.strokeStyle = palette.benchHatch;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = -16; x < W + 16; x += 14) {
      ctx.moveTo(x, benchY + 1);
      ctx.lineTo(x - 10, H);
    }
    ctx.stroke();

    ctx.strokeStyle = palette.axis;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, benchY);
    ctx.lineTo(W, benchY);
    ctx.stroke();

    // Etched Station A / B / C brackets
    ctx.font = '700 9px "Source Code Pro", ui-monospace, Consolas, monospace';
    ctx.textAlign = "center";
    ctx.fillStyle = palette.muted;
    const bracketHalf = clamp(itemHalf + 3, 10, 14);
    for (const st of stations) {
      const s = toScreen(st.x, tableY);
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(s.x - bracketHalf, benchY - 4);
      ctx.lineTo(s.x - bracketHalf, benchY);
      ctx.lineTo(s.x + bracketHalf, benchY);
      ctx.lineTo(s.x + bracketHalf, benchY - 4);
      ctx.stroke();
      ctx.fillText(st.label, s.x, benchY + 11);
    }

    // 5. End-effector motion trail
    if (trail.length > 1) {
      for (let i = 1; i < trail.length; i++) {
        const ratio = i / trail.length;
        const pPrev = toScreen(trail[i - 1].x, trail[i - 1].y);
        const pCur = toScreen(trail[i].x, trail[i].y);
        ctx.beginPath();
        ctx.moveTo(pPrev.x, pPrev.y);
        ctx.lineTo(pCur.x, pCur.y);
        ctx.strokeStyle = palette.accent;
        ctx.globalAlpha = ratio * ratio * 0.42;
        ctx.lineWidth = 1 + ratio * 2;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // Solve current FK points in screen space
    const fk = computeFK(cur.q1, cur.q2, cur.q3);
    const s1 = toScreen(fk.j1.x, fk.j1.y);
    const s2 = toScreen(fk.j2.x, fk.j2.y);
    const s3 = toScreen(fk.j3.x, fk.j3.y);
    const sTcp = toScreen(fk.tcp.x, fk.tcp.y);

    // 6. Grounded base pedestal
    drawBasePedestal(s1);

    // 7. Resting workpieces on workbench (draw behind gripper fingers)
    for (const it of items) {
      if (!it.held) {
        drawWorkpiece(it);
      }
    }

    // 8. Structural arm links + revolute bearing hubs
    drawTaperedLink(s1, s2, 24, 18);
    drawTaperedLink(s2, s3, 17.5, 13);
    drawGripper(s3, sTcp);

    // Draw held workpiece inside parallel jaws
    for (const it of items) {
      if (it.held) {
        drawWorkpiece(it, sTcp);
      }
    }

    drawJointHub(s1, 14, 6);
    drawJointHub(s2, 10.5, 4);
    drawJointHub(s3, 8, 0);

    // 9. Interactive target reticle (only visible during pointer tracking or clamped reach)
    if (tracking) {
      const sTarget = toScreen(
        clampedFeedback.active ? clampedFeedback.x : targetPos.x,
        clampedFeedback.active ? clampedFeedback.y : targetPos.y
      );

      if (clampedFeedback.active) {
        const sRaw = toScreen(clampedFeedback.rawX, clampedFeedback.rawY);
        ctx.beginPath();
        ctx.moveTo(sTarget.x, sTarget.y);
        ctx.lineTo(sRaw.x, sRaw.y);
        ctx.strokeStyle = palette.gold;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      }

      ctx.save();
      ctx.translate(sTarget.x, sTarget.y);
      ctx.strokeStyle = clampedFeedback.active ? palette.gold : palette.accent;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.moveTo(-12, 0);
      ctx.lineTo(-4, 0);
      ctx.moveTo(4, 0);
      ctx.lineTo(12, 0);
      ctx.moveTo(0, -12);
      ctx.lineTo(0, -4);
      ctx.moveTo(0, 4);
      ctx.lineTo(0, 12);
      ctx.stroke();
      ctx.restore();
    }

    updateTelemetryDom(fk);
  }

  let lastTime = null;

  function stepAnimation(now) {
    if (lastTime === null) {
      lastTime = now;
    }
    const rawSec = (now - lastTime) / 1000;
    const dtSec = clamp(rawSec, 0.001, 0.05);
    const dt60 = dtSec * 60;
    lastTime = now;

    // 1. Update desired target (either demo sequence or pointer tracking)
    if (!tracking && autoEnabled) {
      const dur = getPhaseDuration(demoPhase);
      demoT += dtSec / dur;
      if (demoT >= 1) {
        demoT -= 1;
        const activeItem = items[demoItemIdx];
        if (demoPhase === 2) {
          activeItem.held = true;
          activeItem.vy = 0;
        } else if (demoPhase === 5) {
          activeItem.held = false;
          activeItem.vy = 0;
        }

        if (demoPhase === 6) {
          const dst = stations[demoDstIdx];
          demoStartPos = { x: dst.x, y: dst.y + maxReach * 0.22 };
          demoItemIdx = 1 - demoItemIdx;
          const nextItem = items[demoItemIdx];
          demoSrcPos = { x: nextItem.x, y: itemRestY };
          demoDstIdx = findEmptyStationIdx(demoItemIdx);
          demoPhase = 0;
        } else {
          demoPhase += 1;
        }
      }
      const pose = evalDemoPose(demoPhase, demoT);
      targetPos.x = pose.x;
      targetPos.y = pose.y;
      desiredPhi = pose.phi;
      if (pose.grip !== targetGrip) {
        targetGrip = pose.grip;
        gripPulse = 1;
        syncButtons();
      }
    }

    // 2. Solve IK for target
    const sol = solveIK(targetPos.x, targetPos.y, desiredPhi);
    if (tracking && pointerRaw) {
      clampedFeedback.active = sol.clamped;
      clampedFeedback.x = sol.clampedX;
      clampedFeedback.y = sol.clampedY;
      clampedFeedback.rawX = pointerRaw.x;
      clampedFeedback.rawY = pointerRaw.y;
    } else {
      clampedFeedback.active = false;
    }

    // 3. Synchronized velocity-limited actuator response (MoveJ-style joint speed caps)
    const jointAlpha = 1 - Math.exp(-0.18 * dt60);
    const step1 = wrapAngle(sol.q1 - cur.q1) * jointAlpha;
    const step2 = wrapAngle(sol.q2 - cur.q2) * jointAlpha;
    const step3 = wrapAngle(sol.q3 - cur.q3) * jointAlpha;

    const maxStep1 = 3.2 * dtSec; // ~183 deg/s shoulder limit
    const maxStep2 = 3.9 * dtSec; // ~223 deg/s elbow limit
    const maxStep3 = 5.0 * dtSec; // ~286 deg/s wrist limit

    let velScale = 1;
    if (Math.abs(step1) > maxStep1) velScale = Math.min(velScale, maxStep1 / Math.abs(step1));
    if (Math.abs(step2) > maxStep2) velScale = Math.min(velScale, maxStep2 / Math.abs(step2));
    if (Math.abs(step3) > maxStep3) velScale = Math.min(velScale, maxStep3 / Math.abs(step3));

    cur.q1 = wrapAngle(cur.q1 + step1 * velScale);
    cur.q2 = wrapAngle(cur.q2 + step2 * velScale);
    cur.q3 = wrapAngle(cur.q3 + step3 * velScale);

    const gripAlpha = 1 - Math.exp(-0.26 * dt60);
    cur.grip += (targetGrip - cur.grip) * gripAlpha;
    gripPulse = Math.max(0, gripPulse - 0.045 * dt60);

    // 4. Update dual-object physics & end-effector trail
    const fk = computeFK(cur.q1, cur.q2, cur.q3);
    const minPedestalClear = flangeHalf + itemHalf + 4;
    for (const it of items) {
      if (it.held) {
        it.x = fk.tcp.x;
        it.y = fk.tcp.y;
        it.angle = wrapAngle(fk.phi + Math.PI / 2);
        it.vy = 0;
      } else {
        if (it.y > itemRestY) {
          it.vy -= 0.45 * dt60;
          it.y += it.vy * dt60;
          if (it.y <= itemRestY) {
            it.y = itemRestY;
            it.vy = 0;
          }
        }
        // Keep resting objects outside the mounting pedestal column and within reach bounds
        if (Math.abs(it.x) < minPedestalClear) {
          it.x = it.x < 0 ? -minPedestalClear : minPedestalClear;
        }
        it.x = clamp(it.x, -maxReach * 0.72, maxReach * 0.84);
        // Settle rotation upright on workbench
        it.angle = wrapAngle(it.angle * Math.exp(-0.22 * dt60));
      }
    }

    // Keep resting items from overlapping on workbench
    if (!items[0].held && !items[1].held && Math.abs(items[0].y - items[1].y) < itemHalf * 1.8) {
      const dxItems = items[1].x - items[0].x;
      const minSep = itemHalf * 2.3;
      if (Math.abs(dxItems) < minSep) {
        const push = (minSep - Math.abs(dxItems)) * 0.5;
        const dir = dxItems >= 0 ? 1 : -1;
        items[0].x = clamp(items[0].x - dir * push, -maxReach * 0.72, maxReach * 0.84);
        items[1].x = clamp(items[1].x + dir * push, -maxReach * 0.72, maxReach * 0.84);
      }
    }

    const lastTrail = trail[trail.length - 1];
    if (!lastTrail || Math.hypot(fk.tcp.x - lastTrail.x, fk.tcp.y - lastTrail.y) > 2.5) {
      trail.push({ x: fk.tcp.x, y: fk.tcp.y });
      if (trail.length > MAX_TRAIL) {
        trail.shift();
      }
    }

    draw();
    requestAnimationFrame(stepAnimation);
  }

  function setPointerTarget(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const world = toWorld(sx, sy);

    pointerRaw = { x: world.x, y: world.y };
    targetPos.x = world.x;
    targetPos.y = Math.max(world.y, tableY + itemHalf + 1);
    desiredPhi = null;

    if (!tracking) {
      tracking = true;
      syncButtons();
    }

    if (idleResumeTimer) {
      clearTimeout(idleResumeTimer);
      idleResumeTimer = null;
    }
  }

  function resumeAutoCleanly() {
    tracking = false;
    pointerRaw = null;
    clampedFeedback.active = false;
    const fk = computeFK(cur.q1, cur.q2, cur.q3);
    const heldItem = getHeldItem();
    if (heldItem) {
      demoItemIdx = items.indexOf(heldItem);
      demoSrcPos = { x: heldItem.x, y: Math.max(heldItem.y, itemRestY) };
      demoStartPos = { x: fk.tcp.x, y: fk.tcp.y };
      demoDstIdx = findEmptyStationIdx(demoItemIdx);
      demoPhase = 3;
      demoT = 0.35;
    } else {
      demoItemIdx = 1 - demoItemIdx;
      const nextItem = items[demoItemIdx];
      demoStartPos = { x: fk.tcp.x, y: Math.max(fk.tcp.y, itemRestY + maxReach * 0.14) };
      demoSrcPos = { x: clamp(nextItem.x, -maxReach * 0.72, maxReach * 0.84), y: itemRestY };
      demoDstIdx = findEmptyStationIdx(demoItemIdx);
      demoPhase = 0;
      demoT = 0;
    }
    syncButtons();
  }

  function scheduleResume() {
    if (!autoEnabled) return;
    if (idleResumeTimer) clearTimeout(idleResumeTimer);
    idleResumeTimer = setTimeout(resumeAutoCleanly, 3200);
  }

  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    setPointerTarget(e.clientX, e.clientY);
    if (prefersReducedMotion) {
      const sol = solveIK(targetPos.x, targetPos.y, null);
      cur.q1 = sol.q1;
      cur.q2 = sol.q2;
      cur.q3 = sol.q3;
      const heldItem = getHeldItem();
      if (heldItem) {
        const fk = computeFK(cur.q1, cur.q2, cur.q3);
        heldItem.x = fk.tcp.x;
        heldItem.y = fk.tcp.y;
        heldItem.angle = wrapAngle(fk.phi + Math.PI / 2);
      }
      draw();
    }
  });

  canvas.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "touch") return;
    scheduleResume();
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch" || e.pointerType === "pen") {
      setPointerTarget(e.clientX, e.clientY);
      const fk = computeFK(cur.q1, cur.q2, cur.q3);
      let nearItem = Boolean(getHeldItem()) || Math.hypot(targetPos.x - fk.tcp.x, targetPos.y - fk.tcp.y) < 32;
      if (!nearItem) {
        for (const it of items) {
          if (Math.hypot(targetPos.x - it.x, targetPos.y - it.y) < 32) {
            nearItem = true;
            break;
          }
        }
      }
      if (nearItem) {
        toggleGrip();
      }
      scheduleResume();
    } else {
      setPointerTarget(e.clientX, e.clientY);
      toggleGrip();
    }

    if (prefersReducedMotion) {
      const sol = solveIK(targetPos.x, targetPos.y, desiredPhi);
      cur.q1 = sol.q1;
      cur.q2 = sol.q2;
      cur.q3 = sol.q3;
      cur.grip = targetGrip;
      const fk = computeFK(cur.q1, cur.q2, cur.q3);
      for (const it of items) {
        if (it.held) {
          it.x = fk.tcp.x;
          it.y = fk.tcp.y;
          it.angle = wrapAngle(fk.phi + Math.PI / 2);
        } else {
          it.y = itemRestY;
          it.angle = 0;
        }
      }
      draw();
    }
  });

  if (demoBtn) {
    demoBtn.addEventListener("click", () => {
      if (idleResumeTimer) {
        clearTimeout(idleResumeTimer);
        idleResumeTimer = null;
      }
      if (tracking) {
        autoEnabled = true;
        resumeAutoCleanly();
      } else if (!autoEnabled) {
        autoEnabled = true;
        resumeAutoCleanly();
      } else {
        autoEnabled = false;
        syncButtons();
      }
    });
  }

  if (gripBtn) {
    gripBtn.addEventListener("click", () => {
      toggleGrip();
      if (prefersReducedMotion) {
        cur.grip = targetGrip;
        draw();
      }
    });
  }

  refreshIkColors = () => {
    palette = readPalette();
    draw();
  };

  if (window.ResizeObserver) {
    const ro = new ResizeObserver(() => {
      updateGeometry(true);
      draw();
    });
    ro.observe(wrap);
  } else {
    window.addEventListener("resize", () => {
      updateGeometry(true);
      draw();
    });
  }

  // Synchronous initial sizing & showcase pose paint (zero blank frame)
  updateGeometry(false);
  seedInitialShowcasePose();
  draw();

  if (!prefersReducedMotion) {
    requestAnimationFrame(stepAnimation);
  }
})();
