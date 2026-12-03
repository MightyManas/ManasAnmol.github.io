/**
 * Scientific Plots Module (Lazy-loaded Plotly.js)
 * All curves are computed analytically or via real numerical methods in-browser.
 */
(function () {
  let plotlyLoadPromise = null;

  function loadPlotly() {
    if (window.Plotly) return Promise.resolve(window.Plotly);
    if (plotlyLoadPromise) return plotlyLoadPromise;

    plotlyLoadPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.plot.ly/plotly-2.35.2.min.js";
      script.async = true;
      script.onload = () => resolve(window.Plotly);
      script.onerror = () => reject(new Error("Failed to load Plotly.js"));
      document.head.appendChild(script);
    });
    return plotlyLoadPromise;
  }

  function getPlotTheme() {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    if (isLight) {
      return {
        paper: "#ffffff",
        plot: "#f8f6f1",
        text: "#16191e",
        muted: "#4b5563",
        grid: "rgba(15, 76, 129, 0.12)",
        cyan: "#0f4c81",
        amber: "#b45309",
        emerald: "#047857",
        slate: "#64748b"
      };
    }
    return {
      paper: "#111827",
      plot: "#0b111d",
      text: "#e2e8f0",
      muted: "#94a3b8",
      grid: "rgba(148, 163, 184, 0.12)",
      cyan: "#38bdf8",
      amber: "#f59e0b",
      emerald: "#34d399",
      slate: "#64748b"
    };
  }

  function baseLayout(title, xTitle, yTitle, extra = {}) {
    const th = getPlotTheme();
    const layout = {
      autosize: true,
      height: 414,
      title: { text: title, font: { family: "IBM Plex Sans, sans-serif", size: 14, color: th.text }, x: 0.01 },
      paper_bgcolor: th.paper,
      plot_bgcolor: th.plot,
      font: { family: "JetBrains Mono, monospace", size: 11, color: th.muted },
      margin: { l: 64, r: 24, t: 56, b: 74, ...(extra.margin || {}) },
      xaxis: { title: xTitle, gridcolor: th.grid, zerolinecolor: th.grid, ...(extra.xaxis || {}) },
      yaxis: { title: yTitle, gridcolor: th.grid, zerolinecolor: th.grid, ...(extra.yaxis || {}) },
      legend: { orientation: "h", y: -0.25, x: 0, font: { size: 10, color: th.text } },
      hovermode: "closest"
    };
    for (const [k, v] of Object.entries(extra)) {
      if (k !== "xaxis" && k !== "yaxis" && k !== "margin") layout[k] = v;
    }
    return layout;
  }

  // 1. Onsager exact 2D Ising spontaneous magnetization m(T) + critical markers
  function computeIsingExactCurve() {
    const Tc = 2.0 / Math.log(1 + Math.SQRT2); // ≈ 2.269185
    const Ts = [];
    const ms = [];
    for (let T = 0.8; T <= 3.5; T += 0.02) {
      Ts.push(Number(T.toFixed(3)));
      if (T >= Tc) {
        ms.push(0);
      } else {
        const s = Math.sinh(2.0 / T);
        const val = 1.0 - Math.pow(s, -4);
        ms.push(val > 0 ? Math.pow(val, 0.125) : 0);
      }
    }
    return { Ts, ms, Tc };
  }

  // Monte Carlo Percolation finite-size spanning curves (computed on demand)
  function computePercolationFSS(LList = [16, 28], trials = 35) {
    const ps = [];
    for (let p = 0.36; p <= 0.82; p += 0.03) ps.push(Number(p.toFixed(2)));

    return LList.map((L) => {
      const sim = new window.PhysicsSims.PercolationSim(L);
      const probs = ps.map((p) => {
        let spanCount = 0;
        for (let t = 0; t < trials; t++) {
          sim.p = p;
          sim.randomize();
          if (sim.spans) spanCount++;
        }
        return spanCount / trials;
      });
      return { L, ps, probs };
    });
  }

  // 2. SIRW parameter sweep / trajectory
  function computeSirwTrajectories(betaW = 0.38, delta = 0.25, seasonality = 0.2) {
    const sim = new window.PhysicsSims.SirwOdeSim();
    sim.setParams({ betaW, delta, seasonality });
    return {
      t: sim.trajectory.map((d) => d.t),
      S: sim.trajectory.map((d) => d.S),
      I: sim.trajectory.map((d) => d.I),
      W: sim.trajectory.map((d) => d.W),
      R: sim.trajectory.map((d) => d.R),
      r0: (sim.betaI + (sim.betaW * sim.xi) / sim.delta) / sim.gamma
    };
  }

  // 3. Numerical Convergence: Euler O(dt) vs RK4 O(dt^4) on dy/dt = -y, y(0) = 1 at T = 2
  function computeOdeConvergence() {
    const T = 2.0;
    const exact = Math.exp(-T);
    const dts = [0.5, 0.25, 0.125, 0.0625, 0.03125, 0.015625];
    const eulerErr = [];
    const rk4Err = [];

    for (const dt of dts) {
      const steps = Math.round(T / dt);
      let ye = 1.0;
      let yr = 1.0;
      for (let i = 0; i < steps; i++) {
        ye = ye - dt * ye;
        const k1 = -yr;
        const k2 = -(yr + 0.5 * dt * k1);
        const k3 = -(yr + 0.5 * dt * k2);
        const k4 = -(yr + dt * k3);
        yr = yr + (dt / 6.0) * (k1 + 2 * k2 + 2 * k3 + k4);
      }
      eulerErr.push(Math.abs(ye - exact));
      rk4Err.push(Math.abs(yr - exact));
    }
    return { dts, eulerErr, rk4Err };
  }

  // 4. Exact 1D Transverse Field Ising Model ground-state energy per spin e0(h/J)
  function computeTfimEnergyCurve() {
    const hs = [];
    const e0s = [];
    const nK = 240;
    for (let h = 0.0; h <= 2.4; h += 0.05) {
      let integral = 0;
      const dk = Math.PI / nK;
      for (let i = 0; i < nK; i++) {
        const k = (i + 0.5) * dk;
        integral += Math.sqrt(1 + h * h + 2 * h * Math.cos(k)) * dk;
      }
      hs.push(Number(h.toFixed(2)));
      e0s.push(-integral / Math.PI);
    }
    return { hs, e0s };
  }

  // 5. Navier-Stokes Red-Black SOR vs Jacobi divergence residual convergence
  function computeNsConvergence() {
    const sim = new window.PhysicsSims.NavierStokesSim(48, 34);
    sim.pressureIters = 1;
    // Inject a strong initial step before projection
    for (let k = 0; k < 4; k++) {
      sim._injectJets();
      sim._advect();
    }
    // Measure divergence vs number of Red-Black SOR sweeps
    const iters = [];
    const divs = [];
    const pCopy = new Float32Array(sim.pressure);
    const uCopy = new Float32Array(sim.u);
    const vCopy = new Float32Array(sim.v);

    for (let n = 0; n <= 40; n += 2) {
      sim.pressure.set(pCopy);
      sim.u.set(uCopy);
      sim.v.set(vCopy);
      sim.pressureIters = n;
      sim._project();
      sim._computeMetrics();
      iters.push(n);
      divs.push(sim.avgDiv);
    }
    return { iters, divs };
  }

  // 6. Cosmology Press-Schechter PBH Gaussian tail fraction erfc(delta_c / sqrt(2)*sigma)
  function erfcApprox(x) {
    const t = 1.0 / (1.0 + 0.3275911 * Math.abs(x));
    const poly =
      t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
    const res = poly * Math.exp(-x * x);
    return x >= 0 ? res : 2.0 - res;
  }

  function computePbhTailCurve(deltaC = 0.45) {
    const sigmas = [];
    const betas = [];
    for (let s = 0.03; s <= 0.25; s += 0.005) {
      sigmas.push(Number(s.toFixed(3)));
      const b = 0.5 * erfcApprox(deltaC / (Math.SQRT2 * s));
      betas.push(Math.max(b, 1e-30));
    }
    return { sigmas, betas };
  }

  async function renderPlot(containerId, plotType, params = {}) {
    const Plotly = await loadPlotly();
    const el = document.getElementById(containerId);
    if (!el) return;

    const th = getPlotTheme();
    const config = { responsive: true, displayModeBar: true, displaylogo: false };
    let traces = [];
    let layout = {};

    if (plotType === "phase") {
      const { Ts, ms, Tc } = computeIsingExactCurve();
      const fss = computePercolationFSS([16, 28], 30);
      traces = [
        {
          x: Ts,
          y: ms,
          name: "2D Ising |m(T)| (Onsager exact)",
          type: "scatter",
          mode: "lines",
          line: { color: th.cyan, width: 2.5 }
        },
        ...fss.map((curve, idx) => ({
          x: curve.ps,
          y: curve.probs,
          name: `Site Perc. P_span(p), L=${curve.L} (MC)`,
          type: "scatter",
          mode: "lines+markers",
          xaxis: "x2",
          line: { color: idx === 0 ? th.amber : th.emerald, width: 1.8, dash: idx === 0 ? "dot" : "solid" },
          marker: { size: 4 }
        }))
      ];
      layout = baseLayout(
        "Phase Transitions: Onsager 2D Ising & Finite-Size Site Percolation",
        "Ising Temperature T / J (Tc ≈ 2.269)",
        "Order Parameter / Spanning Prob.",
        {
          margin: { t: 82, b: 78 },
          title: { text: "Phase Transitions: Onsager 2D Ising & Finite-Size Site Percolation", font: { family: "IBM Plex Sans, sans-serif", size: 14, color: th.text }, x: 0.01, y: 0.97 },
          xaxis: { domain: [0, 1], title: "Ising T / J (bottom) · Percolation p (top)", gridcolor: th.grid },
          xaxis2: { overlaying: "x", side: "top", range: [0.35, 0.84], showgrid: false, tickfont: { size: 10 } },
          shapes: [
            { type: "line", x0: Tc, x1: Tc, y0: 0, y1: 1, line: { color: th.cyan, width: 1, dash: "dash" } }
          ]
        }
      );
    } else if (plotType === "sirw") {
      const bW = params.betaW ?? 0.38;
      const delta = params.delta ?? 0.25;
      const data = computeSirwTrajectories(bW, delta, params.seasonality ?? 0.2);
      traces = [
        { x: data.t, y: data.I, name: "I(t) Infected", type: "scatter", mode: "lines", line: { color: th.amber, width: 2.5 } },
        { x: data.t, y: data.W, name: "W(t) Wastewater", type: "scatter", mode: "lines", line: { color: th.cyan, width: 2.5 } },
        { x: data.t, y: data.S, name: "S(t) Susceptible", type: "scatter", mode: "lines", line: { color: th.slate, width: 1.6, dash: "dot" } },
        { x: data.t, y: data.R, name: "R(t) Recovered", type: "scatter", mode: "lines", line: { color: th.emerald, width: 1.6, dash: "dash" } }
      ];
      layout = baseLayout(
        `SIRW Coupled Dynamics (R₀_eff = ${data.r0.toFixed(2)}, β_W=${bW.toFixed(2)}, δ=${delta.toFixed(2)})`,
        "Time t (days)",
        "Compartment Fraction / Normalized Load"
      );
    } else if (plotType === "convergence") {
      const { dts, eulerErr, rk4Err } = computeOdeConvergence();
      traces = [
        {
          x: dts,
          y: eulerErr,
          name: "Forward Euler O(Δt)",
          type: "scatter",
          mode: "lines+markers",
          line: { color: th.amber, width: 2.2 }
        },
        {
          x: dts,
          y: rk4Err,
          name: "Runge-Kutta 4 O(Δt⁴)",
          type: "scatter",
          mode: "lines+markers",
          line: { color: th.cyan, width: 2.5 }
        }
      ];
      layout = baseLayout(
        "Solver Convergence Benchmark: dy/dt = -y at t = 2.0",
        "Step Size Δt (log)",
        "Global Error |y_num - e⁻²| (log)",
        {
          xaxis: { type: "log", autorange: "reversed", title: "Step Size Δt", gridcolor: th.grid },
          yaxis: { type: "log", title: "Absolute Error", gridcolor: th.grid }
        }
      );
    } else if (plotType === "tfim") {
      const { hs, e0s } = computeTfimEnergyCurve();
      const markH = params.h ?? 1.0;
      const nearestIdx = hs.reduce((best, val, idx) => (Math.abs(val - markH) < Math.abs(hs[best] - markH) ? idx : best), 0);
      traces = [
        {
          x: hs,
          y: e0s,
          name: "Exact 1D TFIM Ground-State Energy e₀(h)",
          type: "scatter",
          mode: "lines",
          line: { color: th.cyan, width: 2.5 }
        },
        {
          x: [hs[nearestIdx]],
          y: [e0s[nearestIdx]],
          name: `Selected Field h/J = ${hs[nearestIdx].toFixed(2)}`,
          type: "scatter",
          mode: "markers",
          marker: { color: th.amber, size: 10 }
        }
      ];
      layout = baseLayout(
        "1D Transverse Field Ising Model: Exact Analytical Ground-State Energy",
        "Transverse Field h / J (Quantum Critical Point at h/J = 1)",
        "Energy per Spin E₀ / (N·J)",
        {
          shapes: [{ type: "line", x0: 1.0, x1: 1.0, y0: Math.min(...e0s), y1: Math.max(...e0s), line: { color: th.amber, width: 1, dash: "dash" } }]
        }
      );
    } else if (plotType === "percolation-fss") {
      const fss = computePercolationFSS([14, 24, 38], 35);
      traces = fss.map((curve, idx) => ({
        x: curve.ps,
        y: curve.probs,
        name: `L = ${curve.L} (${35} MC trials/pt)`,
        type: "scatter",
        mode: "lines+markers",
        line: { color: [th.slate, th.cyan, th.amber][idx], width: 2.2 },
        marker: { size: 5 }
      }));
      layout = baseLayout(
        "2D Site Percolation Finite-Size Scaling (Live Browser Monte Carlo)",
        "Occupation Probability p (p_c ≈ 0.5927)",
        "Spanning Probability P_span(p)",
        {
          shapes: [{ type: "line", x0: 0.5927, x1: 0.5927, y0: 0, y1: 1, line: { color: th.emerald, width: 1.2, dash: "dash" } }]
        }
      );
    } else if (plotType === "ns-sor") {
      const { iters, divs } = computeNsConvergence();
      traces = [
        {
          x: iters,
          y: divs,
          name: "Red-Black SOR ⟨|∇·u|⟩",
          type: "scatter",
          mode: "lines+markers",
          line: { color: th.cyan, width: 2.4 }
        }
      ];
      layout = baseLayout(
        "Pressure-Poisson Projection Residual vs. Red-Black SOR Sweeps (48×34 MAC Grid)",
        "SOR Sweep Count",
        "Mean Divergence Residual ⟨|∇·u|⟩ (log)",
        { yaxis: { type: "log", title: "Mean |∇·u|", gridcolor: th.grid } }
      );
    } else if (plotType === "pbh") {
      const dc = params.deltaC ?? 0.45;
      const { sigmas, betas } = computePbhTailCurve(dc);
      traces = [
        {
          x: sigmas,
          y: betas,
          name: `Press-Schechter β(σ) for δ_c = ${dc.toFixed(2)}`,
          type: "scatter",
          mode: "lines",
          line: { color: th.amber, width: 2.5 }
        }
      ];
      layout = baseLayout(
        "Primordial Black Hole Collapse Fraction (Gaussian Tail Sensitivity)",
        "Fluctuation RMS Amplitude σ(M)",
        "Collapse Fraction β(M) (log)",
        { yaxis: { type: "log", range: [-15, 0], title: "β(M)", gridcolor: th.grid } }
      );
    } else if (plotType === "softmax") {
      const T = params.temp ?? 1.0;
      const logits = [3.2, 1.8, 0.9, 0.2, -0.4];
      const classes = ["Tiger", "Snake", "Ram", "Boar", "Other"];
      const exps = logits.map((z) => Math.exp(z / T));
      const sum = exps.reduce((a, b) => a + b, 0);
      const probs = exps.map((e) => e / sum);
      traces = [
        {
          x: classes,
          y: probs,
          type: "bar",
          marker: { color: [th.cyan, th.slate, th.slate, th.slate, th.slate] }
        }
      ];
      layout = baseLayout(
        `Interactive Softmax Temperature Calibration (T = ${T.toFixed(2)}, Illustrative Logits)`,
        "Hand-Sign Class",
        "Predicted Probability p_i",
        { yaxis: { range: [0, 1], title: "Probability", gridcolor: th.grid } }
      );
    }

    // Remove any placeholder text before Plotly mounts
    for (const node of Array.from(el.childNodes)) {
      if (node.nodeType === Node.TEXT_NODE) node.remove();
    }
    await Plotly.react(el, traces, layout, config);
    Plotly.Plots.resize(el);
  }

  window.addEventListener("resize", () => {
    if (!window.Plotly) return;
    ["main-plotly", "dossier-plot"].forEach((id) => {
      const node = document.getElementById(id);
      if (node && node.classList.contains("js-plotly-plot")) {
        window.Plotly.Plots.resize(node);
      }
    });
  });

  window.SciPlots = {
    loadPlotly,
    renderPlot
  };
})();
