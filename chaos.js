/**
 * Chaos Map Blueprint Laboratory
 * 1. Clifford Stipple Strange Attractor (2D wispy density manifold)
 * 2. Lorenz-63 3D Butterfly Attractor (RK4 + Twin-Trajectory Divergence)
 * 3. Logistic Bifurcation Diagram (x_{n+1} = r x_n (1 - x_n))
 * 4. Rössler 3D Attractor (RK4 + 3D rotation)
 */
document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const themeBtn = document.getElementById("bp-theme-toggle");
  const modePill = document.getElementById("bp-mode-pill");
  const canvas = document.getElementById("chaos-canvas");
  const ctx = canvas.getContext("2d");
  const sparkCanvas = document.getElementById("divergence-spark");
  const sparkCtx = sparkCanvas ? sparkCanvas.getContext("2d") : null;

  const slidersHost = document.getElementById("bp-sliders");
  const telemetryHost = document.getElementById("bp-telemetry");
  const eqHost = document.getElementById("bp-eq");
  const calloutTitle = document.getElementById("bp-callout-title");
  const calloutDesc = document.getElementById("bp-callout-desc");
  const clockEl = document.getElementById("bp-clock");
  const toggleRunBtn = document.getElementById("bp-toggle-run");
  const resetBtn = document.getElementById("bp-reset");

  // Theme sync (light blueprint default on chaos page, or switch to dark schematic)
  const applyBpTheme = (th) => {
    root.setAttribute("data-bp-theme", th);
    localStorage.setItem("bp-theme", th);
    if (themeBtn) themeBtn.textContent = th === "light" ? "DARK SCHEMATIC" : "BLUEPRINT LIGHT";
  };
  applyBpTheme(localStorage.getItem("bp-theme") || "light");

  // Live Pune IST clock
  const updateClock = () => {
    if (!clockEl) return;
    try {
      const now = new Date();
      clockEl.textContent =
        "PUNE · " +
        now.toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false
        }) +
        " IST";
    } catch {
      clockEl.textContent = "PUNE · IST";
    }
  };
  updateClock();
  setInterval(updateClock, 1000);

  const renderMath = (el) => {
    if (typeof window.renderMathInElement === "function" && el) {
      window.renderMathInElement(el, {
        delimiters: [
          { left: "\\[", right: "\\]", display: true },
          { left: "\\(", right: "\\)", display: false }
        ],
        throwOnError: false
      });
    }
  };

  // --- Chaos Engines ---
  const state = {
    activeMap: "clifford",
    running: true,
    yaw: 0.65,
    pitch: 0.35,
    dragging: false,
    lastMouse: null,
    // Clifford
    clifford: { a: -1.7, b: 1.8, c: -0.9, d: -0.4, x: 0.1, y: 0.1, count: 0 },
    // Lorenz
    lorenz: {
      sigma: 10.0,
      rho: 28.0,
      beta: 2.667,
      dt: 0.006,
      p1: [1.0, 1.0, 1.0],
      p2: [1.0002, 1.0, 1.0],
      trail1: [],
      trail2: [],
      divHistory: [],
      steps: 0
    },
    // Logistic bifurcation
    logistic: { rMin: 2.6, samples: 140, currentCol: 0, done: false },
    // Rossler
    rossler: {
      a: 0.2,
      b: 0.2,
      c: 5.7,
      dt: 0.025,
      p1: [0.1, 0.0, 0.0],
      p2: [0.1005, 0.0, 0.0],
      trail1: [],
      trail2: [],
      divHistory: [],
      steps: 0
    }
  };

  const mapMeta = {
    clifford: {
      tag: "CLIFFORD MAP",
      desc: "2D Strange Attractor density field. Iterates coupled trigonometric folding into a wispy invariant manifold.",
      eq: "\\(x_{n+1}=\\sin(ay_n)+c\\cos(ax_n), \\; y_{n+1}=\\sin(bx_n)+d\\cos(by_n)\\)",
      controls: [
        { key: "a", label: "a", min: -2.2, max: 2.2, step: 0.05 },
        { key: "b", label: "b", min: -2.2, max: 2.2, step: 0.05 },
        { key: "c", label: "c", min: -2.0, max: 2.0, step: 0.05 },
        { key: "d", label: "d", min: -2.0, max: 2.0, step: 0.05 }
      ]
    },
    lorenz: {
      tag: "LORENZ-63",
      desc: "3D atmospheric convection butterfly. Tracks twin trajectories offset by δ₀ = 2×10⁻⁴ to visualize Lyapunov divergence. Drag to orbit 3D.",
      eq: "\\(\\dot{x}=\\sigma(y-x), \\; \\dot{y}=x(\\rho-z)-y, \\; \\dot{z}=xy-\\beta z\\)",
      controls: [
        { key: "sigma", label: "σ (Prandtl)", min: 4.0, max: 18.0, step: 0.5 },
        { key: "rho", label: "ρ (Rayleigh)", min: 14.0, max: 36.0, step: 0.5 },
        { key: "beta", label: "β (Geometry)", min: 0.8, max: 4.0, step: 0.1 }
      ]
    },
    logistic: {
      tag: "FEIGENBAUM CASCADE",
      desc: "Classic 1D period-doubling route to chaos across growth parameter r ∈ [r_min, 4.0], revealing period-3 windows.",
      eq: "\\(x_{n+1} = r\\,x_n\\,(1 - x_n), \\qquad \\delta \\approx 4.6692\\)",
      controls: [
        { key: "rMin", label: "r_min", min: 2.4, max: 3.55, step: 0.05 },
        { key: "samples", label: "Iterations / r", min: 60, max: 220, step: 20 }
      ]
    },
    rossler: {
      tag: "RÖSSLER-76",
      desc: "Continuous 3D folded-band spiral attractor integrated via RK4 with twin-trajectory separation. Drag to orbit 3D.",
      eq: "\\(\\dot{x}=-y-z, \\; \\dot{y}=x+ay, \\; \\dot{z}=b+z(x-c)\\)",
      controls: [
        { key: "a", label: "a", min: 0.1, max: 0.35, step: 0.01 },
        { key: "b", label: "b", min: 0.1, max: 0.5, step: 0.02 },
        { key: "c", label: "c", min: 3.0, max: 8.5, step: 0.1 }
      ]
    }
  };

  function getColors() {
    const isLight = root.getAttribute("data-bp-theme") === "light";
    return isLight
      ? {
          ink: "rgba(29, 78, 216, 0.16)",
          primary: "#1d4ed8",
          twin: "#b45309",
          grid: "rgba(29, 78, 216, 0.14)",
          text: "#475569"
        }
      : {
          ink: "rgba(56, 189, 248, 0.18)",
          primary: "#38bdf8",
          twin: "#f59e0b",
          grid: "rgba(56, 189, 248, 0.16)",
          text: "#94a3b8"
        };
  }

  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(440, Math.floor(rect.height));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      resetActiveMap();
    }
  }

  function resetActiveMap() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (state.activeMap === "clifford") {
      state.clifford.x = 0.1;
      state.clifford.y = 0.1;
      state.clifford.count = 0;
      stepClifford(12000);
    } else if (state.activeMap === "lorenz") {
      state.lorenz.p1 = [1.0, 1.0, 1.0];
      state.lorenz.p2 = [1.0002, 1.0, 1.0];
      state.lorenz.trail1 = [];
      state.lorenz.trail2 = [];
      state.lorenz.divHistory = [];
      state.lorenz.steps = 0;
      for (let i = 0; i < 450; i++) stepLorenz();
    } else if (state.activeMap === "logistic") {
      state.logistic.currentCol = 0;
      state.logistic.done = false;
      stepLogisticBatch(180);
    } else if (state.activeMap === "rossler") {
      state.rossler.p1 = [0.1, 0.0, 0.0];
      state.rossler.p2 = [0.1005, 0.0, 0.0];
      state.rossler.trail1 = [];
      state.rossler.trail2 = [];
      state.rossler.divHistory = [];
      state.rossler.steps = 0;
      for (let i = 0; i < 380; i++) stepRossler();
    }
  }

  function stepClifford(iters = 5500) {
    const cl = state.clifford;
    const cols = getColors();
    const w = canvas.width;
    const h = canvas.height;
    const scale = Math.min(w, h) * 0.2;
    const cx = w * 0.5;
    const cy = h * 0.52;

    ctx.fillStyle = cols.ink;
    let x = cl.x;
    let y = cl.y;

    for (let i = 0; i < iters; i++) {
      const nx = Math.sin(cl.a * y) + cl.c * Math.cos(cl.a * x);
      const ny = Math.sin(cl.b * x) + cl.d * Math.cos(cl.b * y);
      x = nx;
      y = ny;
      const px = cx + x * scale;
      const py = cy + y * scale;
      ctx.fillRect(px, py, 1.15, 1.15);
    }
    cl.x = x;
    cl.y = y;
    cl.count += iters;
  }

  function rk4(p, dt, deriv) {
    const k1 = deriv(p);
    const p2 = [p[0] + 0.5 * dt * k1[0], p[1] + 0.5 * dt * k1[1], p[2] + 0.5 * dt * k1[2]];
    const k2 = deriv(p2);
    const p3 = [p[0] + 0.5 * dt * k2[0], p[1] + 0.5 * dt * k2[1], p[2] + 0.5 * dt * k2[2]];
    const k3 = deriv(p3);
    const p4 = [p[0] + dt * k3[0], p[1] + dt * k3[1], p[2] + dt * k3[2]];
    const k4 = deriv(p4);
    return [
      p[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
      p[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
      p[2] + (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2])
    ];
  }

  function stepLorenz() {
    const L = state.lorenz;
    const deriv = ([x, y, z]) => [L.sigma * (y - x), x * (L.rho - z) - y, x * y - L.beta * z];
    L.p1 = rk4(L.p1, L.dt, deriv);
    L.p2 = rk4(L.p2, L.dt, deriv);
    L.trail1.push(L.p1);
    L.trail2.push(L.p2);
    if (L.trail1.length > 1600) L.trail1.shift();
    if (L.trail2.length > 1600) L.trail2.shift();

    const dist = Math.hypot(L.p1[0] - L.p2[0], L.p1[1] - L.p2[1], L.p1[2] - L.p2[2]);
    L.divHistory.push(dist);
    if (L.divHistory.length > 160) L.divHistory.shift();
    L.steps++;
  }

  function stepRossler() {
    const R = state.rossler;
    const deriv = ([x, y, z]) => [-y - z, x + R.a * y, R.b + z * (x - R.c)];
    R.p1 = rk4(R.p1, R.dt, deriv);
    R.p2 = rk4(R.p2, R.dt, deriv);
    R.trail1.push(R.p1);
    R.trail2.push(R.p2);
    if (R.trail1.length > 1600) R.trail1.shift();
    if (R.trail2.length > 1600) R.trail2.shift();

    const dist = Math.hypot(R.p1[0] - R.p2[0], R.p1[1] - R.p2[1], R.p1[2] - R.p2[2]);
    R.divHistory.push(dist);
    if (R.divHistory.length > 160) R.divHistory.shift();
    R.steps++;
  }

  function project3D(pt, scale, zOffset, cx, cy) {
    const cosY = Math.cos(state.yaw);
    const sinY = Math.sin(state.yaw);
    const cosP = Math.cos(state.pitch);
    const sinP = Math.sin(state.pitch);
    const x = pt[0];
    const y = pt[1];
    const z = pt[2] - zOffset;
    const x1 = x * cosY - y * sinY;
    const y1 = x * sinY + y * cosY;
    const z1 = z * cosP - y1 * sinP;
    return [cx + x1 * scale, cy - z1 * scale];
  }

  function draw3DAttractor(model, scaleFactor, zOffset) {
    const cols = getColors();
    const w = canvas.width;
    const h = canvas.height;
    const cx = w * 0.5;
    const cy = h * 0.54;
    const scale = Math.min(w, h) * scaleFactor;

    ctx.clearRect(0, 0, w, h);

    const drawTrail = (trail, stroke, width) => {
      if (trail.length < 2) return;
      ctx.beginPath();
      for (let i = 0; i < trail.length; i++) {
        const [px, py] = project3D(trail[i], scale, zOffset, cx, cy);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    };

    drawTrail(model.trail2, cols.twin, 1.0);
    drawTrail(model.trail1, cols.primary, 1.35);

    // Current heads
    [
      [model.p1, cols.primary],
      [model.p2, cols.twin]
    ].forEach(([pt, col]) => {
      const [px, py] = project3D(pt, scale, zOffset, cx, cy);
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });
  }

  function stepLogisticBatch(colsPerTick = 45) {
    const lg = state.logistic;
    if (lg.done) return;
    const cols = getColors();
    const w = canvas.width;
    const h = canvas.height;
    const padX = 36;
    const padY = 44;
    const plotW = w - padX * 2;
    const plotH = h - padY * 2;

    ctx.fillStyle = cols.ink;
    const totalCols = Math.max(200, Math.floor(plotW));

    for (let k = 0; k < colsPerTick; k++) {
      if (lg.currentCol >= totalCols) {
        lg.done = true;
        break;
      }
      const frac = lg.currentCol / totalCols;
      const r = lg.rMin + frac * (4.0 - lg.rMin);
      let x = 0.5;
      for (let burn = 0; burn < 150; burn++) x = r * x * (1 - x);
      const px = padX + frac * plotW;
      for (let s = 0; s < lg.samples; s++) {
        x = r * x * (1 - x);
        const py = padY + (1 - x) * plotH;
        ctx.fillRect(px, py, 1.1, 1.1);
      }
      lg.currentCol++;
    }
  }

  function drawSparkline(history) {
    if (!sparkCtx || !sparkCanvas) return;
    const w = sparkCanvas.width;
    const h = sparkCanvas.height;
    const cols = getColors();
    sparkCtx.clearRect(0, 0, w, h);

    if (!history || history.length < 2) return;
    const maxV = Math.max(1e-4, ...history);
    sparkCtx.beginPath();
    for (let i = 0; i < history.length; i++) {
      const px = (i / (history.length - 1)) * w;
      const py = h - 6 - (history[i] / maxV) * (h - 14);
      if (i === 0) sparkCtx.moveTo(px, py);
      else sparkCtx.lineTo(px, py);
    }
    sparkCtx.strokeStyle = cols.twin;
    sparkCtx.lineWidth = 1.5;
    sparkCtx.stroke();
  }

  function updateTelemetry() {
    if (!telemetryHost) return;
    let items = [];
    if (state.activeMap === "clifford") {
      const cl = state.clifford;
      items = [
        { lbl: "SAMPLES", val: cl.count.toLocaleString() },
        { lbl: "x_n", val: cl.x.toFixed(4) },
        { lbl: "y_n", val: cl.y.toFixed(4) },
        { lbl: "DIMENSION", val: "2D MANIFOLD" }
      ];
    } else if (state.activeMap === "lorenz") {
      const L = state.lorenz;
      const d = L.divHistory[L.divHistory.length - 1] || 0;
      items = [
        { lbl: "ITERATIONS", val: String(L.steps) },
        { lbl: "‖Δr(t)‖", val: d.toExponential(2) },
        { lbl: "x(t)", val: L.p1[0].toFixed(2) },
        { lbl: "z(t)", val: L.p1[2].toFixed(2) }
      ];
      drawSparkline(L.divHistory);
    } else if (state.activeMap === "logistic") {
      const lg = state.logistic;
      items = [
        { lbl: "RANGE r", val: `${lg.rMin.toFixed(2)} → 4.00` },
        { lbl: "ONSET r_∞", val: "3.56995" },
        { lbl: "SAMPLES/r", val: String(lg.samples) },
        { lbl: "STATUS", val: lg.done ? "COMPLETE" : "SWEEPING" }
      ];
    } else if (state.activeMap === "rossler") {
      const R = state.rossler;
      const d = R.divHistory[R.divHistory.length - 1] || 0;
      items = [
        { lbl: "ITERATIONS", val: String(R.steps) },
        { lbl: "‖Δr(t)‖", val: d.toExponential(2) },
        { lbl: "x(t)", val: R.p1[0].toFixed(2) },
        { lbl: "y(t)", val: R.p1[1].toFixed(2) }
      ];
      drawSparkline(R.divHistory);
    }

    telemetryHost.innerHTML = items
      .map(
        (m) => `
      <div class="bp-metric">
        <span class="bp-metric-lbl">${m.lbl}</span>
        <span class="bp-metric-val">${m.val}</span>
      </div>`
      )
      .join("");
  }

  function buildSliders() {
    const meta = mapMeta[state.activeMap];
    const model = state[state.activeMap];
    if (calloutTitle) calloutTitle.textContent = meta.tag;
    if (calloutDesc) calloutDesc.textContent = meta.desc;
    if (eqHost) {
      eqHost.innerHTML = meta.eq;
      renderMath(eqHost);
    }
    if (sparkCanvas) {
      sparkCanvas.style.display = state.activeMap === "lorenz" || state.activeMap === "rossler" ? "block" : "none";
    }

    slidersHost.innerHTML = "";
    meta.controls.forEach((ctrl) => {
      const row = document.createElement("div");
      row.className = "bp-slider-row";
      const lbl = document.createElement("label");
      lbl.htmlFor = `bp-${ctrl.key}`;
      lbl.textContent = ctrl.label;
      const valEl = document.createElement("span");
      const dec = ctrl.step < 0.1 ? 2 : ctrl.step < 1 ? 1 : 0;
      valEl.textContent = Number(model[ctrl.key]).toFixed(dec);

      const input = document.createElement("input");
      input.type = "range";
      input.id = `bp-${ctrl.key}`;
      input.min = ctrl.min;
      input.max = ctrl.max;
      input.step = ctrl.step;
      input.value = model[ctrl.key];

      input.addEventListener("input", () => {
        const v = parseFloat(input.value);
        valEl.textContent = v.toFixed(dec);
        model[ctrl.key] = v;
        if (state.activeMap === "clifford" || state.activeMap === "logistic") {
          resetActiveMap();
        }
        updateTelemetry();
      });

      row.append(lbl, valEl, input);
      slidersHost.appendChild(row);
    });
  }

  function switchMap(key) {
    if (!mapMeta[key]) return;
    state.activeMap = key;
    document.querySelectorAll("[data-chaos-map]").forEach((b) => {
      b.classList.toggle("active", b.dataset.chaosMap === key);
    });
    if (modePill) modePill.textContent = `ATTRACTOR · ${mapMeta[key].tag}`;
    buildSliders();
    resetActiveMap();
    updateTelemetry();
  }

  document.querySelectorAll("[data-chaos-map]").forEach((btn) => {
    btn.addEventListener("click", () => switchMap(btn.dataset.chaosMap));
  });

  if (modePill) {
    const order = ["clifford", "lorenz", "logistic", "rossler"];
    modePill.addEventListener("click", () => {
      const idx = order.indexOf(state.activeMap);
      switchMap(order[(idx + 1) % order.length]);
    });
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-bp-theme") === "light" ? "dark" : "light";
      applyBpTheme(next);
      resetActiveMap();
    });
  }

  if (toggleRunBtn) {
    toggleRunBtn.addEventListener("click", () => {
      state.running = !state.running;
      toggleRunBtn.textContent = state.running ? "Pause" : "Run";
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      resetActiveMap();
      updateTelemetry();
    });
  }

  // Drag to orbit 3D attractors (Lorenz / Rossler)
  canvas.addEventListener("pointerdown", (e) => {
    state.dragging = true;
    state.lastMouse = { x: e.clientX, y: e.clientY };
  });
  window.addEventListener("pointerup", () => {
    state.dragging = false;
    state.lastMouse = null;
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!state.dragging || !state.lastMouse) return;
    const dx = e.clientX - state.lastMouse.x;
    const dy = e.clientY - state.lastMouse.y;
    state.yaw += dx * 0.008;
    state.pitch = Math.max(-1.2, Math.min(1.2, state.pitch + dy * 0.008));
    state.lastMouse = { x: e.clientX, y: e.clientY };
    if (state.activeMap === "lorenz") draw3DAttractor(state.lorenz, 0.015, 25);
    if (state.activeMap === "rossler") draw3DAttractor(state.rossler, 0.025, 2);
  });

  function tick() {
    if (state.running) {
      if (state.activeMap === "clifford" && state.clifford.count < 260000) {
        stepClifford(3500);
      } else if (state.activeMap === "lorenz") {
        for (let i = 0; i < 4; i++) stepLorenz();
        state.yaw += 0.0025;
        draw3DAttractor(state.lorenz, 0.015, 25);
      } else if (state.activeMap === "logistic" && !state.logistic.done) {
        stepLogisticBatch(24);
      } else if (state.activeMap === "rossler") {
        for (let i = 0; i < 3; i++) stepRossler();
        state.yaw += 0.0025;
        draw3DAttractor(state.rossler, 0.025, 2);
      }
      updateTelemetry();
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  switchMap("clifford");
  window.addEventListener("load", () => renderMath(document.body));
  requestAnimationFrame(tick);
});
