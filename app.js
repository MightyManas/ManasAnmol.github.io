/**
 * Portfolio Controller — Simulation Kernel, Theme Manager, Math Typesetting & Config Hydration
 */
document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.SITE_CONFIG || {};

  // 1. Hydrate config links
  if (cfg.domain) {
    const brandDomain = document.getElementById("brand-domain");
    const footerDomain = document.getElementById("footer-domain");
    if (brandDomain) brandDomain.textContent = cfg.domain;
    if (footerDomain) footerDomain.textContent = cfg.domain;
  }
  if (cfg.email) {
    const emailEl = document.getElementById("link-email");
    if (emailEl) {
      emailEl.textContent = cfg.email;
      emailEl.href = `mailto:${cfg.email}`;
    }
  }
  if (cfg.links) {
    const ghIds = ["link-github", "contact-github"];
    const liIds = ["link-linkedin", "contact-linkedin"];
    ghIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el && cfg.links.github) el.href = cfg.links.github;
    });
    liIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el && cfg.links.linkedin) el.href = cfg.links.linkedin;
    });
  }

  // 2. Theme Toggle (Dark Lab <-> Light Monograph)
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-label");

  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    localStorage.setItem("portfolio-theme", theme);
    if (themeLabel) {
      themeLabel.textContent = theme === "dark" ? "MONOGRAPH" : "DARK LAB";
    }
  };

  const savedTheme = localStorage.getItem("portfolio-theme") || "dark";
  applyTheme(savedTheme);

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      renderFrame();
    });
  }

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

  // Run initial KaTeX once deferred scripts load
  window.addEventListener("load", () => renderMath(document.body));
  setTimeout(() => renderMath(document.body), 400);

  // 4. Simulation Kernel Setup
  const canvas = document.getElementById("sim-canvas");
  const ctx = canvas.getContext("2d");
  const simTitleEl = document.getElementById("sim-title");
  const simEqEl = document.getElementById("sim-equation");
  const simSlidersEl = document.getElementById("sim-sliders");
  const simMetricsEl = document.getElementById("sim-metrics");
  const canvasHintEl = document.getElementById("canvas-hint");
  const toggleRunBtn = document.getElementById("sim-toggle-run");
  const resetBtn = document.getElementById("sim-reset");

  const sims = {
    ising: new window.PhysicsSims.IsingMetropolisSim(64),
    percolation: new window.PhysicsSims.PercolationSim(56),
    sirw: new window.PhysicsSims.SirwOdeSim(),
    fluid: new window.PhysicsSims.NavierStokesSim(96, 68)
  };

  const simMeta = {
    ising: {
      title: "2D Ising · Metropolis-Hastings MCMC",
      hint: "Click or drag on lattice to align spin domain",
      equation: "\\(H = -J \\sum_{\\langle i,j\\rangle} s_i s_j - h \\sum_i s_i, \\quad T_c \\approx 2.269\\,J/k_B\\)",
      controls: [
        {
          key: "T",
          label: "Temperature T / J (Tc ≈ 2.27)",
          min: 0.5,
          max: 4.5,
          step: 0.05,
          get: () => sims.ising.T
        },
        {
          key: "h",
          label: "External Field h",
          min: -0.6,
          max: 0.6,
          step: 0.05,
          get: () => sims.ising.h
        }
      ]
    },
    percolation: {
      title: "2D Site Percolation · BFS Cluster Labeling",
      hint: "Amber = spanning cluster across lattice (pc ≈ 0.593)",
      equation: "\\(P_\\infty(p) \\sim (p - p_c)^\\beta, \\quad p_c^{\\text{site}}(\\square) \\approx 0.5927\\)",
      controls: [
        {
          key: "p",
          label: "Occupation Probability p",
          min: 0.25,
          max: 0.85,
          step: 0.005,
          get: () => sims.percolation.p
        }
      ]
    },
    sirw: {
      title: "SIRW Wastewater-Epidemic · RK4 ODE Solver",
      hint: "Coupled S-I-R-W dynamics with seasonal rainfall forcing",
      equation: "\\(\\dot{I} = (\\beta_I I + \\beta_W W)S - \\gamma I, \\quad \\dot{W} = \\xi I - \\delta W\\)",
      controls: [
        {
          key: "betaW",
          label: "Wastewater Transmission β_W",
          min: 0.05,
          max: 0.8,
          step: 0.02,
          get: () => sims.sirw.betaW
        },
        {
          key: "delta",
          label: "Pathogen Decay Rate δ",
          min: 0.1,
          max: 0.6,
          step: 0.02,
          get: () => sims.sirw.delta
        },
        {
          key: "seasonality",
          label: "Rainfall Forcing Amplitude α",
          min: 0.0,
          max: 0.6,
          step: 0.02,
          get: () => sims.sirw.seasonality
        }
      ]
    },
    fluid: {
      title: "2D Navier-Stokes · Staggered MAC Grid",
      hint: "Drag across fluid to impart momentum & inject dye",
      equation: "\\(\\partial_t \\mathbf{u} + (\\mathbf{u}\\cdot\\nabla)\\mathbf{u} = -\\tfrac{1}{\\rho}\\nabla p + \\nu\\nabla^2\\mathbf{u} + \\mathbf{f}, \\quad \\nabla\\cdot\\mathbf{u} = 0\\)",
      controls: [
        {
          key: "jetStrength",
          label: "Opposing Jet Force f_x",
          min: 4.0,
          max: 24.0,
          step: 1.0,
          get: () => sims.fluid.jetStrength
        },
        {
          key: "nu",
          label: "Kinematic Viscosity ν",
          min: 0.0,
          max: 0.001,
          step: 0.0001,
          get: () => sims.fluid.nu
        }
      ]
    }
  };

  let activeKey = "ising";
  let isRunning = true;
  let pointerDown = false;
  let lastPointer = null;

  const getPalette = () => {
    const isDark = root.getAttribute("data-theme") !== "light";
    if (isDark) {
      return {
        bg: "#0a0e14",
        spinUp: "#38bdf8",
        spinDown: "#131b26",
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
        curveR: "rgba(52, 211, 153, 0.45)"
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
      curveR: "rgba(4, 120, 87, 0.45)"
    };
  };

  const buildControls = () => {
    const meta = simMeta[activeKey];
    if (simTitleEl) simTitleEl.textContent = meta.title;
    if (canvasHintEl) canvasHintEl.textContent = meta.hint;
    if (simEqEl) {
      simEqEl.innerHTML = meta.equation;
      renderMath(simEqEl);
    }

    simSlidersEl.innerHTML = "";
    meta.controls.forEach((ctrl) => {
      const row = document.createElement("div");
      row.className = "slider-row";

      const label = document.createElement("label");
      const id = `ctrl-${ctrl.key}`;
      label.htmlFor = id;
      label.textContent = ctrl.label;

      const valSpan = document.createElement("span");
      valSpan.className = "slider-val";
      const decimals = ctrl.step < 0.001 ? 4 : ctrl.step < 0.01 ? 3 : 2;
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
        sims[activeKey].setParams({ [ctrl.key]: val });
        renderFrame();
      });

      row.append(label, valSpan, input);
      simSlidersEl.appendChild(row);
    });
  };

  const updateMetrics = () => {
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

  const renderFrame = () => {
    sims[activeKey].render(ctx, canvas.width, canvas.height, getPalette());
    updateMetrics();
  };

  const switchSim = (key) => {
    if (!sims[key]) return;
    activeKey = key;
    document.querySelectorAll(".sim-tab").forEach((tab) => {
      const isMatch = tab.dataset.sim === key;
      tab.classList.toggle("active", isMatch);
      tab.setAttribute("aria-selected", String(isMatch));
    });
    buildControls();
    renderFrame();
  };

  document.querySelectorAll(".sim-tab").forEach((tab) => {
    tab.addEventListener("click", () => switchSim(tab.dataset.sim));
  });

  document.querySelectorAll("[data-load-sim]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchSim(btn.dataset.loadSim);
      document.getElementById("workbench").scrollIntoView({ behavior: "smooth", block: "center" });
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
      if (activeKey === "sirw") {
        sims.sirw.cursor = 2;
      }
      renderFrame();
    });
  }

  // Interactive lattice/fluid pointer perturbation
  const handleCanvasPointer = (e) => {
    const rect = canvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;

    if (activeKey === "ising") {
      sims.ising.perturbPatch(nx, ny, 5);
      renderFrame();
    } else if (activeKey === "fluid") {
      const dxNorm = lastPointer ? nx - lastPointer.nx : 0.04;
      const dyNorm = lastPointer ? ny - lastPointer.ny : 0.0;
      sims.fluid.injectPointerImpulse(nx, ny, dxNorm, dyNorm);
      lastPointer = { nx, ny };
      renderFrame();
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
  });
  canvas.addEventListener("pointermove", (e) => {
    if (pointerDown) handleCanvasPointer(e);
  });

  // Animation loop
  let lastTick = 0;
  const loop = (ts) => {
    if (isRunning && ts - lastTick > 36) {
      lastTick = ts;
      if (activeKey === "ising") {
        sims.ising.step(2);
        renderFrame();
      } else if (activeKey === "sirw" && sims.sirw.cursor < sims.sirw.trajectory.length) {
        sims.sirw.step();
        renderFrame();
      } else if (activeKey === "fluid") {
        sims.fluid.step(1);
        renderFrame();
      }
    }
    requestAnimationFrame(loop);
  };

  buildControls();
  renderFrame();
  requestAnimationFrame(loop);

  // 5. Copy Email & Print CV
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
