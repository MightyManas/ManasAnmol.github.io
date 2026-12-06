/**
 * Home Page Controller — Theme, KaTeX, Hero Navier-Stokes (simu-stuff) & Contact
 */
document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.SITE_CONFIG || {};
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (cfg.domain) {
    const foot = document.getElementById("footer-domain");
    if (foot) foot.textContent = cfg.domain;
  }
  if (cfg.cvPdf) {
    const cvBtn = document.getElementById("download-cv-btn");
    if (cvBtn) cvBtn.href = cfg.cvPdf;
  }
  if (cfg.links) {
    ["hero-github-btn", "contact-github"].forEach((id) => {
      const el = document.getElementById(id);
      if (el && cfg.links.github) el.href = cfg.links.github;
    });
    ["hero-linkedin-btn", "contact-linkedin"].forEach((id) => {
      const el = document.getElementById(id);
      if (el && cfg.links.linkedin) el.href = cfg.links.linkedin;
    });
  }

  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-label");

  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    localStorage.setItem("portfolio-theme", theme);
    if (themeLabel) themeLabel.textContent = theme === "dark" ? "MONOGRAPH" : "DARK LAB";
  };
  applyTheme(localStorage.getItem("portfolio-theme") || "dark");

  const getPalette = () => ({
    bg: root.getAttribute("data-theme") !== "light" ? "#080d16" : "#f8f6f0"
  });

  const renderMath = () => {
    if (typeof window.renderMathInElement === "function") {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: "\\[", right: "\\]", display: true },
          { left: "\\(", right: "\\)", display: false }
        ],
        throwOnError: false
      });
    }
  };
  window.addEventListener("load", renderMath);
  setTimeout(renderMath, 350);

  // Featured Navier-Stokes Simulation
  const canvas = document.getElementById("hero-fluid-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const slidersEl = document.getElementById("hero-fluid-sliders");
  const metricsEl = document.getElementById("hero-fluid-metrics");
  const toggleBtn = document.getElementById("hero-fluid-toggle");
  const resetBtn = document.getElementById("hero-fluid-reset");
  const hintEl = document.getElementById("hero-fluid-hint");

  const fluid = new window.PhysicsSims.NavierStokesSim(96, 68);
  fluid.step(42);
  let running = !reducedMotion;
  let pointerDown = false;
  let lastPointer = null;

  if (reducedMotion && toggleBtn && hintEl) {
    toggleBtn.textContent = "Run";
    hintEl.textContent = "Paused (prefers-reduced-motion) · click Run to animate";
  }

  const renderFluid = () => {
    if (!ctx) return;
    fluid.render(ctx, canvas.width, canvas.height, getPalette());
    if (metricsEl) {
      metricsEl.innerHTML = fluid
        .getMetrics()
        .map(
          (m) => `
          <div class="metric-cell">
            <span class="metric-label">${m.label}</span>
            <span class="metric-value ${m.highlight ? "highlight" : ""}">${m.value}</span>
          </div>`
        )
        .join("");
    }
  };

  [
    { key: "jetStrength", label: "Opposing Jet Force f_x", min: 4.0, max: 24.0, step: 1.0, val: fluid.jetStrength },
    { key: "nu", label: "Kinematic Viscosity ν", min: 0.0, max: 0.001, step: 0.0001, val: fluid.nu }
  ].forEach((ctrl) => {
    const row = document.createElement("div");
    row.className = "slider-row";
    const label = document.createElement("label");
    label.htmlFor = `home-${ctrl.key}`;
    label.textContent = ctrl.label;
    const dec = ctrl.step < 0.001 ? 4 : 0;
    const valSpan = document.createElement("span");
    valSpan.className = "slider-val";
    valSpan.textContent = ctrl.val.toFixed(dec);
    const input = document.createElement("input");
    input.type = "range";
    input.id = `home-${ctrl.key}`;
    input.min = ctrl.min;
    input.max = ctrl.max;
    input.step = ctrl.step;
    input.value = ctrl.val;
    input.addEventListener("input", () => {
      const v = parseFloat(input.value);
      valSpan.textContent = v.toFixed(dec);
      fluid.setParams({ [ctrl.key]: v });
      renderFluid();
    });
    row.append(label, valSpan, input);
    if (slidersEl) slidersEl.appendChild(row);
  });

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      running = !running;
      toggleBtn.textContent = running ? "Pause" : "Run";
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      fluid.randomize();
      fluid.step(20);
      renderFluid();
    });
  }

  const handlePointer = (e) => {
    const rect = canvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const dxNorm = lastPointer ? nx - lastPointer.nx : 0.04;
    const dyNorm = lastPointer ? ny - lastPointer.ny : 0.0;
    fluid.injectPointerImpulse(nx, ny, dxNorm, dyNorm);
    lastPointer = { nx, ny };
    renderFluid();
  };

  if (canvas) {
    canvas.addEventListener("pointerdown", (e) => {
      pointerDown = true;
      lastPointer = null;
      handlePointer(e);
    });
    window.addEventListener("pointerup", () => {
      pointerDown = false;
      lastPointer = null;
    });
    canvas.addEventListener("pointermove", (e) => {
      if (pointerDown) handlePointer(e);
    });
  }

  const isVisible = () => {
    if (!canvas) return false;
    const r = canvas.getBoundingClientRect();
    return r.bottom >= -60 && r.top <= window.innerHeight + 60;
  };

  let lastTick = 0;
  const loop = (ts) => {
    if (running && isVisible() && ts - lastTick > 36) {
      lastTick = ts;
      fluid.step(1);
      renderFluid();
    }
    requestAnimationFrame(loop);
  };

  renderFluid();
  requestAnimationFrame(loop);

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      renderFluid();
    });
  }

  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = cfg.email || "manasanmol77@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
        const orig = copyBtn.textContent;
        copyBtn.textContent = `Copied ${email} ✓`;
        setTimeout(() => {
          copyBtn.textContent = orig;
        }, 2200);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }
});
