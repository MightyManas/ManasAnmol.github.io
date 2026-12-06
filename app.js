/**
 * Portfolio Controller — Hero Navier-Stokes (simu-stuff), 4-Tab Lab, Lazy Plotly Figures & Theme
 */
document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.SITE_CONFIG || {};
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Hydrate config links
  if (cfg.domain) {
    const brandDomain = document.getElementById("brand-domain");
    const footerDomain = document.getElementById("footer-domain");
    if (brandDomain) brandDomain.textContent = cfg.domain;
    if (footerDomain) footerDomain.textContent = cfg.domain;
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
    const liEl = document.getElementById("contact-linkedin");
    if (liEl && cfg.links.linkedin) liEl.href = cfg.links.linkedin;
  }

  // 2. Theme Toggle
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-label");

  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    localStorage.setItem("portfolio-theme", theme);
    if (themeLabel) themeLabel.textContent = theme === "dark" ? "MONOGRAPH" : "DARK LAB";
  };
  applyTheme(localStorage.getItem("portfolio-theme") || "dark");

  const getPalette = () => {
    const isDark = root.getAttribute("data-theme") !== "light";
    if (isDark) {
      return {
        bg: "#080d16",
        spinUp: "#38bdf8",
        spinDown: "#121a28",
        spanning: "#f59e0b",
        largest: "#38bdf8",
        mediumCluster: "#2b6cb0",
        smallCluster: "#1e293b",
        grid: "rgba(148, 163, 184, 0.12)",
        axis: "rgba(226, 232, 240, 0.35)",
        text: "#94a3b8",
        curveI: "#f59e0b",
        curveW: "#38bdf8",
        curveS: "rgba(148, 163, 184, 0.45)",
        curveR: "rgba(52, 211, 153, 0.55)"
      };
    }
    return {
      bg: "#f8f6f0",
      spinUp: "#0f4c81",
      spinDown: "#e5e0d5",
      spanning: "#b45309",
      largest: "#0f4c81",
      mediumCluster: "#648cb4",
      smallCluster: "#cbd5e1",
      grid: "rgba(15, 76, 129, 0.1)",
      axis: "rgba(22, 25, 30, 0.35)",
      text: "#4b5563",
      curveI: "#b45309",
      curveW: "#0f4c81",
      curveS: "rgba(75, 85, 99, 0.45)",
      curveR: "rgba(4, 120, 87, 0.5)"
    };
  };

  // 3. KaTeX Helper
  const renderMath = (targetEl = document.body) => {
    if (typeof window.renderMathInElement === "function") {
      window.renderMathInElement(targetEl, {
        delimiters: [
          { left: "\\[", right: "\\]", display: true },
          { left: "\\(", right: "\\)", display: false }
        ],
        throwOnError: false
      });
    }
  };
  window.addEventListener("load", () => renderMath(document.body));
  setTimeout(() => renderMath(document.body), 400);

  // Reusable slider builder
  const buildSliders = (container, controls, targetSim, onUpdate, prefix) => {
    if (!container) return;
    container.innerHTML = "";
    controls.forEach((ctrl) => {
      const row = document.createElement("div");
      row.className = "slider-row";

      const label = document.createElement("label");
      const id = `${prefix}-${ctrl.key}`;
      label.htmlFor = id;
      label.textContent = ctrl.label;

      const decimals = ctrl.step < 0.001 ? 4 : ctrl.step < 0.01 ? 3 : ctrl.step >= 1 ? 0 : 2;
      const valSpan = document.createElement("span");
      valSpan.className = "slider-val";
      valSpan.textContent = Number(ctrl.get()).toFixed(decimals);

      const input = document.createElement("input");
      input.type = "range";
      input.id = id;
      input.min = ctrl.min;
      input.max = ctrl.max;
      input.step = ctrl.step;
      input.value = ctrl.get();

      input.addEventListener("input", () => {
        const val = parseFloat(input.value);
        valSpan.textContent = val.toFixed(decimals);
        targetSim.setParams({ [ctrl.key]: val });
        onUpdate();
      });

      row.append(label, valSpan, input);
      container.appendChild(row);
    });
  };

  // 4. Hero Live Navier-Stokes (simu-stuff Up Front)
  const heroCanvas = document.getElementById("hero-fluid-canvas");
  const heroCtx = heroCanvas ? heroCanvas.getContext("2d") : null;
  const heroSlidersEl = document.getElementById("hero-fluid-sliders");
  const heroMetricsEl = document.getElementById("hero-fluid-metrics");
  const heroToggleBtn = document.getElementById("hero-fluid-toggle");
  const heroResetBtn = document.getElementById("hero-fluid-reset");
  const heroHintEl = document.getElementById("hero-fluid-hint");

  const heroFluid = new window.PhysicsSims.NavierStokesSim(96, 68);
  // Seed initial jet collision so first frame shows crisp colliding plumes immediately
  heroFluid.step(42);
  let heroRunning = !reducedMotion;
  let heroPointerDown = false;
  let heroLastPointer = null;

  if (reducedMotion && heroToggleBtn && heroHintEl) {
    heroToggleBtn.textContent = "Run";
    heroHintEl.textContent = "Paused (prefers-reduced-motion) · click Run to animate";
  }

  const renderHeroFluid = () => {
    if (!heroCtx) return;
    heroFluid.render(heroCtx, heroCanvas.width, heroCanvas.height, getPalette());
    if (heroMetricsEl) {
      heroMetricsEl.innerHTML = heroFluid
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

  buildSliders(
    heroSlidersEl,
    [
      { key: "jetStrength", label: "Opposing Jet Force f_x", min: 4.0, max: 24.0, step: 1.0, get: () => heroFluid.jetStrength },
      { key: "nu", label: "Kinematic Viscosity ν", min: 0.0, max: 0.001, step: 0.0001, get: () => heroFluid.nu }
    ],
    heroFluid,
    renderHeroFluid,
    "hero"
  );

  if (heroToggleBtn) {
    heroToggleBtn.addEventListener("click", () => {
      heroRunning = !heroRunning;
      heroToggleBtn.textContent = heroRunning ? "Pause" : "Run";
    });
  }
  if (heroResetBtn) {
    heroResetBtn.addEventListener("click", () => {
      heroFluid.randomize();
      heroFluid.step(20);
      renderHeroFluid();
    });
  }

  const handleHeroPointer = (e) => {
    const rect = heroCanvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const dxNorm = heroLastPointer ? nx - heroLastPointer.nx : 0.04;
    const dyNorm = heroLastPointer ? ny - heroLastPointer.ny : 0.0;
    heroFluid.injectPointerImpulse(nx, ny, dxNorm, dyNorm);
    heroLastPointer = { nx, ny };
    renderHeroFluid();
  };

  if (heroCanvas) {
    heroCanvas.addEventListener("pointerdown", (e) => {
      heroPointerDown = true;
      heroLastPointer = null;
      handleHeroPointer(e);
    });
    heroCanvas.addEventListener("pointermove", (e) => {
      if (heroPointerDown) handleHeroPointer(e);
    });
  }

  // 5. Computational Laboratory (4 Verified Experiments)
  const canvas = document.getElementById("sim-canvas");
  const ctx = canvas.getContext("2d");
  const simTitleEl = document.getElementById("sim-title");
  const simExplainerEl = document.getElementById("sim-explainer");
  const simEqEl = document.getElementById("sim-equation");
  const simSlidersEl = document.getElementById("sim-sliders");
  const simMetricsEl = document.getElementById("sim-metrics");
  const canvasHintEl = document.getElementById("canvas-hint");
  const toggleRunBtn = document.getElementById("sim-toggle-run");
  const resetBtn = document.getElementById("sim-reset");

  const sims = {
    fluid: new window.PhysicsSims.NavierStokesSim(96, 68),
    ising: new window.PhysicsSims.IsingMetropolisSim(64),
    percolation: new window.PhysicsSims.PercolationSim(56),
    sirw: new window.PhysicsSims.SirwOdeSim()
  };

  const simMeta = {
    fluid: {
      title: "2D Navier-Stokes · Staggered MAC Grid (simu-stuff)",
      explainer:
        "Eulerian incompressible fluid solver using BFECC/MacCormack advection, viscous diffusion, and Red-Black SOR pressure projection for opposing colliding dye jets.",
      hint: "Drag across fluid to impart momentum & inject dye",
      equation: "\\(\\partial_t \\mathbf{u} + (\\mathbf{u}\\cdot\\nabla)\\mathbf{u} = -\\tfrac{1}{\\rho}\\nabla p + \\nu\\nabla^2\\mathbf{u} + \\mathbf{f}, \\quad \\nabla\\cdot\\mathbf{u} = 0\\)",
      controls: [
        { key: "jetStrength", label: "Opposing Jet Force f_x", min: 4.0, max: 24.0, step: 1.0, get: () => sims.fluid.jetStrength },
        { key: "nu", label: "Kinematic Viscosity ν", min: 0.0, max: 0.001, step: 0.0001, get: () => sims.fluid.nu }
      ]
    },
    ising: {
      title: "2D Ising Model · Metropolis-Hastings MCMC",
      explainer:
        "Single-spin-flip Markov chain Monte Carlo on a 64×64 periodic lattice. Observe domain coarsening below Tc ≈ 2.269 and critical fluctuations near Tc.",
      hint: "Click or drag on lattice to align spin domain",
      equation: "\\(H = -J \\sum_{\\langle i,j\\rangle} s_i s_j - h \\sum_i s_i, \\quad T_c \\approx 2.269\\,J/k_B\\)",
      controls: [
        { key: "T", label: "Temperature T / J (Tc ≈ 2.27)", min: 0.5, max: 4.5, step: 0.05, get: () => sims.ising.T },
        { key: "h", label: "External Field h", min: -0.6, max: 0.6, step: 0.05, get: () => sims.ising.h }
      ]
    },
    percolation: {
      title: "2D Site Percolation · Hoshen-Kopelman Labeling",
      explainer:
        "Single-pass Hoshen-Kopelman Union-Find cluster identification on a 56×56 lattice. Sweep occupation probability p across pc ≈ 0.5927 to watch the spanning cluster emerge.",
      hint: "Amber highlights a spanning cluster across boundaries",
      equation: "\\(P_\\infty(p) \\sim (p - p_c)^\\beta, \\quad p_c^{\\text{site}}(\\square) \\approx 0.5927\\)",
      controls: [
        { key: "p", label: "Occupation Probability p", min: 0.25, max: 0.85, step: 0.005, get: () => sims.percolation.p }
      ]
    },
    sirw: {
      title: "SIR / SIRW Wastewater-Epidemic · RK4 ODE Solver",
      explainer:
        "Coupled S-I-R-W compartments solved via 4th-order Runge-Kutta. Set β_W = 0 for classic SIR dynamics, or increase β_W to couple environmental wastewater transmission.",
      hint: "Adjust environmental transmission β_W, decay δ, or seasonality α",
      equation: "\\(\\dot{I} = (\\beta_I I + \\beta_W W)S - \\gamma I, \\quad \\dot{W} = \\xi I - \\delta W\\)",
      controls: [
        { key: "betaW", label: "Wastewater Transmission β_W (0 = pure SIR)", min: 0.0, max: 0.8, step: 0.02, get: () => sims.sirw.betaW },
        { key: "delta", label: "Pathogen Decay Rate δ", min: 0.1, max: 0.6, step: 0.02, get: () => sims.sirw.delta },
        { key: "seasonality", label: "Rainfall Forcing Amplitude α", min: 0.0, max: 0.6, step: 0.02, get: () => sims.sirw.seasonality }
      ]
    }
  };

  let activeKey = "fluid";
  let isRunning = !reducedMotion;
  let pointerDown = false;
  let lastPointer = null;

  if (reducedMotion && toggleRunBtn) {
    toggleRunBtn.textContent = "Run";
  }

  const updateLabMetrics = () => {
    const metrics = sims[activeKey].getMetrics();
    simMetricsEl.innerHTML = metrics
      .map(
        (m) => `
      <div class="metric-cell">
        <span class="metric-label">${m.label}</span>
        <span class="metric-value ${m.highlight ? "highlight" : ""}">${m.value}</span>
      </div>`
      )
      .join("");
  };

  const renderLabFrame = () => {
    sims[activeKey].render(ctx, canvas.width, canvas.height, getPalette());
    updateLabMetrics();
  };

  const switchSim = (key) => {
    if (!sims[key]) return;
    activeKey = key;
    const meta = simMeta[key];
    document.querySelectorAll(".sim-tab").forEach((tab) => {
      const isMatch = tab.dataset.sim === key;
      tab.classList.toggle("active", isMatch);
      tab.setAttribute("aria-selected", String(isMatch));
    });
    if (simTitleEl) simTitleEl.textContent = meta.title;
    if (simExplainerEl) simExplainerEl.textContent = meta.explainer;
    if (canvasHintEl) canvasHintEl.textContent = meta.hint;
    if (simEqEl) {
      simEqEl.innerHTML = meta.equation;
      renderMath(simEqEl);
    }
    buildSliders(simSlidersEl, meta.controls, sims[key], renderLabFrame, "lab");
    renderLabFrame();
  };

  const urlSim = new URLSearchParams(window.location.search).get("sim");
  if (urlSim && sims[urlSim]) {
    activeKey = urlSim;
  }

  document.querySelectorAll(".sim-tab").forEach((tab) => {
    tab.addEventListener("click", () => switchSim(tab.dataset.sim));
  });

  document.querySelectorAll("[data-load-sim]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchSim(btn.dataset.loadSim);
      document.getElementById("laboratory").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    });
  });

  if (toggleRunBtn) {
    toggleRunBtn.addEventListener("click", () => {
      isRunning = !isRunning;
      toggleRunBtn.textContent = isRunning ? "Pause" : "Run";
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      sims[activeKey].randomize();
      if (activeKey === "sirw") sims.sirw.cursor = 2;
      if (activeKey === "fluid") sims.fluid.step(20);
      renderLabFrame();
    });
  }

  const handleCanvasPointer = (e) => {
    const rect = canvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;

    if (activeKey === "ising") {
      sims.ising.perturbPatch(nx, ny, 5);
      renderLabFrame();
    } else if (activeKey === "fluid") {
      const dxNorm = lastPointer ? nx - lastPointer.nx : 0.04;
      const dyNorm = lastPointer ? ny - lastPointer.ny : 0.0;
      sims.fluid.injectPointerImpulse(nx, ny, dxNorm, dyNorm);
      lastPointer = { nx, ny };
      renderLabFrame();
    }
  };

  canvas.addEventListener("pointerdown", (e) => {
    pointerDown = true;
    lastPointer = null;
    handleCanvasPointer(e);
  });
  window.addEventListener("pointerup", () => {
    pointerDown = false;
    lastPointer = null;
    heroPointerDown = false;
    heroLastPointer = null;
  });
  canvas.addEventListener("pointermove", (e) => {
    if (pointerDown) handleCanvasPointer(e);
  });

  const isVisible = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.bottom >= -60 && r.top <= window.innerHeight + 60;
  };

  let lastTick = 0;
  const loop = (ts) => {
    if (ts - lastTick > 36) {
      lastTick = ts;
      if (heroRunning && isVisible(heroCanvas)) {
        heroFluid.step(1);
        renderHeroFluid();
      }
      if (isRunning && isVisible(canvas)) {
        if (activeKey === "ising") {
          sims.ising.step(2);
          renderLabFrame();
        } else if (activeKey === "sirw" && sims.sirw.cursor < sims.sirw.trajectory.length) {
          sims.sirw.step();
          renderLabFrame();
        } else if (activeKey === "fluid") {
          sims.fluid.step(1);
          renderLabFrame();
        }
      }
    }
    requestAnimationFrame(loop);
  };

  sims.fluid.step(30);
  switchSim(activeKey);
  renderHeroFluid();
  requestAnimationFrame(loop);

  // 6. Lazy-loaded Plotly.js Scientific Plots Section
  const plotTabs = document.querySelectorAll(".plot-tab");
  const mainPlotControls = document.getElementById("main-plot-controls");
  const mainPlotCaption = document.getElementById("main-plot-caption");
  const mainPlotBox = document.getElementById("main-plotly");
  let activePlot = "ns-sor";
  let plotsInitialized = false;
  const plotParams = { betaW: 0.38, delta: 0.25, h: 1.0 };

  const plotMeta = {
    "ns-sor": {
      caption:
        "Red-Black SOR pressure-Poisson convergence measured on a 48×34 staggered MAC grid: mean velocity divergence residual ⟨|∇·u|⟩ vs. SOR sweep count.",
      controls: []
    },
    sirw: {
      caption:
        "Coupled SIRW epidemic trajectories computed with RK4 integration. Adjust wastewater transmission β_W and decay rate δ to inspect R₀_eff and peak timing.",
      controls: [
        { key: "betaW", label: "Wastewater Transmission β_W", min: 0.0, max: 0.8, step: 0.02 },
        { key: "delta", label: "Pathogen Decay Rate δ", min: 0.1, max: 0.6, step: 0.02 }
      ]
    },
    phase: {
      caption:
        "Analytical Onsager spontaneous magnetization |m(T)| for the 2D Ising model alongside live browser Monte Carlo spanning probability P_span(p) for 2D site percolation (L = 16, 28).",
      controls: []
    },
    tfim: {
      caption:
        "Exact analytical ground-state energy per spin e₀(h/J) of the 1D Transverse Field Ising Model from Jordan-Wigner fermionization, highlighting the quantum critical point at h/J = 1.",
      controls: [{ key: "h", label: "Transverse Field Marker h / J", min: 0.0, max: 2.4, step: 0.05 }]
    }
  };

  const buildPlotControls = () => {
    const meta = plotMeta[activePlot];
    if (mainPlotCaption) mainPlotCaption.textContent = meta.caption;
    if (!mainPlotControls) return;
    mainPlotControls.innerHTML = "";

    meta.controls.forEach((ctrl) => {
      const row = document.createElement("div");
      row.className = "slider-row";

      const label = document.createElement("label");
      label.htmlFor = `pctrl-${ctrl.key}`;
      label.textContent = ctrl.label;

      const valSpan = document.createElement("span");
      valSpan.className = "slider-val";
      valSpan.textContent = plotParams[ctrl.key].toFixed(2);

      const input = document.createElement("input");
      input.type = "range";
      input.id = `pctrl-${ctrl.key}`;
      input.min = ctrl.min;
      input.max = ctrl.max;
      input.step = ctrl.step;
      input.value = plotParams[ctrl.key];

      input.addEventListener("input", () => {
        const v = parseFloat(input.value);
        valSpan.textContent = v.toFixed(2);
        plotParams[ctrl.key] = v;
        renderActivePlot();
      });

      row.append(label, valSpan, input);
      mainPlotControls.appendChild(row);
    });
  };

  const renderActivePlot = () => {
    if (!window.SciPlots) return;
    if (mainPlotBox && mainPlotBox.textContent.includes("Scroll into view")) {
      mainPlotBox.textContent = "Rendering scientific figure…";
    }
    window.SciPlots.renderPlot("main-plotly", activePlot, plotParams)
      .then(() => {
        if (mainPlotBox) {
          for (const node of Array.from(mainPlotBox.childNodes)) {
            if (node.nodeType === Node.TEXT_NODE) node.remove();
          }
        }
      })
      .catch(() => {
        if (mainPlotBox) mainPlotBox.textContent = "Interactive plot requires network access to Plotly CDN.";
      });
  };

  plotTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activePlot = tab.dataset.plot;
      plotTabs.forEach((t) => {
        const match = t === tab;
        t.classList.toggle("active", match);
        t.setAttribute("aria-selected", String(match));
      });
      buildPlotControls();
      plotsInitialized = true;
      renderActivePlot();
    });
  });

  buildPlotControls();

  const plotsSection = document.getElementById("plots");
  if (plotsSection && "IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !plotsInitialized) {
          plotsInitialized = true;
          obs.disconnect();
          renderActivePlot();
        }
      },
      { rootMargin: "180px" }
    );
    obs.observe(plotsSection);
  } else {
    plotsInitialized = true;
    renderActivePlot();
  }

  // Theme switch redraws canvases & Plotly
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      renderHeroFluid();
      renderLabFrame();
      if (plotsInitialized) renderActivePlot();
    });
  }

  // 7. Copy Email & Print CV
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

  const printBtn = document.getElementById("print-cv-btn");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }
});
