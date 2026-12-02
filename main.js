const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");
const themeToggle = document.querySelector(".theme-toggle");
const root = document.documentElement;
const savedTheme = localStorage.getItem("portfolio-theme") || "dark";
let refreshBgColors = null;

function setTheme(theme) {
  root.dataset.theme = theme;
  if (refreshBgColors) {
    refreshBgColors();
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
      this.trailDuration = Math.random() * 60 + 30;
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
        ctx.globalAlpha = fade * 0.85;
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
          `<b style="color:var(--muted);font-weight:500;">(${totalSign}${compactCurrency.format(totalChange)}) · Market Closed</b>`;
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
