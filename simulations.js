/**
 * Computational Physics Simulation Engines
 * 1. 2D Ising Model via Metropolis-Hastings Monte Carlo
 * 2. 2D Site Percolation with BFS Cluster Labeling & Spanning Detection
 * 3. Coupled SIRW Wastewater-Epidemic ODE Solver (4th-order Runge-Kutta)
 */

class IsingMetropolisSim {
  constructor(size = 64) {
    this.L = size;
    this.N = size * size;
    this.spins = new Int8Array(this.N);
    this.T = 2.27; // Near critical temperature T_c ≈ 2.269185
    this.h = 0.0;
    this.J = 1.0;
    this.sweeps = 0;
    this.magnetization = 0;
    this.energy = 0;
    this.randomize();
  }

  randomize() {
    for (let i = 0; i < this.N; i++) {
      this.spins[i] = Math.random() < 0.5 ? 1 : -1;
    }
    this.sweeps = 0;
    this.computeObservables();
  }

  setParams({ T, h }) {
    if (typeof T === "number") this.T = Math.max(0.4, Math.min(5.0, T));
    if (typeof h === "number") this.h = Math.max(-1.0, Math.min(1.0, h));
  }

  perturbPatch(nx, ny, radius = 5) {
    const cx = Math.floor(nx * this.L);
    const cy = Math.floor(ny * this.L);
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy <= radius * radius) {
          const x = (cx + dx + this.L) % this.L;
          const y = (cy + dy + this.L) % this.L;
          this.spins[y * this.L + x] = 1;
        }
      }
    }
    this.computeObservables();
  }

  step(numSweeps = 2) {
    const L = this.L;
    const N = this.N;
    const invT = 1.0 / this.T;
    const spins = this.spins;
    const J = this.J;
    const h = this.h;

    for (let s = 0; s < numSweeps; s++) {
      for (let k = 0; k < N; k++) {
        const idx = (Math.random() * N) | 0;
        const x = idx % L;
        const y = (idx / L) | 0;

        const up = spins[((y - 1 + L) % L) * L + x];
        const down = spins[((y + 1) % L) * L + x];
        const left = spins[y * L + ((x - 1 + L) % L)];
        const right = spins[y * L + ((x + 1) % L)];

        const si = spins[idx];
        const dE = 2.0 * si * (J * (up + down + left + right) + h);

        if (dE <= 0 || Math.random() < Math.exp(-dE * invT)) {
          spins[idx] = -si;
        }
      }
      this.sweeps++;
    }
    this.computeObservables();
  }

  computeObservables() {
    const L = this.L;
    const spins = this.spins;
    let sumS = 0;
    let sumE = 0;
    for (let y = 0; y < L; y++) {
      const rowOffset = y * L;
      const nextRow = ((y + 1) % L) * L;
      for (let x = 0; x < L; x++) {
        const si = spins[rowOffset + x];
        const right = spins[rowOffset + ((x + 1) % L)];
        const down = spins[nextRow + x];
        sumS += si;
        sumE += -this.J * si * (right + down) - this.h * si;
      }
    }
    this.magnetization = Math.abs(sumS) / this.N;
    this.energy = sumE / this.N;
  }

  render(ctx, width, height, palette) {
    const L = this.L;
    const cellW = width / L;
    const cellH = height / L;

    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, width, height);

    for (let y = 0; y < L; y++) {
      for (let x = 0; x < L; x++) {
        const s = this.spins[y * L + x];
        ctx.fillStyle = s === 1 ? palette.spinUp : palette.spinDown;
        ctx.fillRect(
          Math.floor(x * cellW),
          Math.floor(y * cellH),
          Math.ceil(cellW),
          Math.ceil(cellH)
        );
      }
    }
  }

  getMetrics() {
    const tc = 2.269;
    const regime =
      Math.abs(this.T - tc) < 0.12
        ? "CRITICAL"
        : this.T < tc
        ? "ORDERED"
        : "PARAMAGNETIC";
    return [
      { label: "T / J", value: this.T.toFixed(2) },
      { label: "|M| / N", value: this.magnetization.toFixed(3) },
      { label: "E / N", value: this.energy.toFixed(3) },
      { label: "REGIME", value: regime, highlight: regime === "CRITICAL" }
    ];
  }
}

class PercolationSim {
  constructor(size = 56) {
    this.L = size;
    this.N = size * size;
    this.p = 0.593; // Critical threshold p_c ≈ 0.592746
    this.thresholds = new Float32Array(this.N);
    this.labels = new Int32Array(this.N);
    this.clusterSizes = [];
    this.spanningLabel = -1;
    this.largestLabel = -1;
    this.largestSize = 0;
    this.numClusters = 0;
    this.spans = false;
    this.randomize();
  }

  randomize() {
    for (let i = 0; i < this.N; i++) {
      this.thresholds[i] = Math.random();
    }
    this.solveClusters();
  }

  setParams({ p }) {
    if (typeof p === "number") {
      this.p = Math.max(0.2, Math.min(0.85, p));
      this.solveClusters();
    }
  }

  solveClusters() {
    // Hoshen-Kopelman algorithm with Union-Find path compression
    const L = this.L;
    const N = this.N;
    const labels = this.labels;
    const thresholds = this.thresholds;
    const p = this.p;

    labels.fill(-1);
    const parent = [];
    const compSize = [];
    const minX = [];
    const maxX = [];
    const minY = [];
    const maxY = [];

    const findRoot = (x) => {
      let r = x;
      while (parent[r] !== r) r = parent[r];
      while (parent[x] !== r) {
        const nxt = parent[x];
        parent[x] = r;
        x = nxt;
      }
      return r;
    };

    const union = (a, b) => {
      const ra = findRoot(a);
      const rb = findRoot(b);
      if (ra === rb) return ra;
      const keep = compSize[ra] >= compSize[rb] ? ra : rb;
      const drop = keep === ra ? rb : ra;
      parent[drop] = keep;
      compSize[keep] += compSize[drop];
      if (minX[drop] < minX[keep]) minX[keep] = minX[drop];
      if (maxX[drop] > maxX[keep]) maxX[keep] = maxX[drop];
      if (minY[drop] < minY[keep]) minY[keep] = minY[drop];
      if (maxY[drop] > maxY[keep]) maxY[keep] = maxY[drop];
      return keep;
    };

    let nextLabel = 0;
    for (let y = 0; y < L; y++) {
      for (let x = 0; x < L; x++) {
        const idx = y * L + x;
        if (thresholds[idx] > p) continue;

        const left = x > 0 ? labels[idx - 1] : -1;
        const up = y > 0 ? labels[idx - L] : -1;

        if (left === -1 && up === -1) {
          const lbl = nextLabel++;
          parent.push(lbl);
          compSize.push(1);
          minX.push(x);
          maxX.push(x);
          minY.push(y);
          maxY.push(y);
          labels[idx] = lbl;
        } else if (left !== -1 && up === -1) {
          const r = findRoot(left);
          labels[idx] = r;
          compSize[r]++;
          if (x < minX[r]) minX[r] = x;
          if (x > maxX[r]) maxX[r] = x;
          if (y < minY[r]) minY[r] = y;
          if (y > maxY[r]) maxY[r] = y;
        } else if (left === -1 && up !== -1) {
          const r = findRoot(up);
          labels[idx] = r;
          compSize[r]++;
          if (x < minX[r]) minX[r] = x;
          if (x > maxX[r]) maxX[r] = x;
          if (y < minY[r]) minY[r] = y;
          if (y > maxY[r]) maxY[r] = y;
        } else {
          const r = union(left, up);
          labels[idx] = r;
          compSize[r]++;
          if (x < minX[r]) minX[r] = x;
          if (x > maxX[r]) maxX[r] = x;
          if (y < minY[r]) minY[r] = y;
          if (y > maxY[r]) maxY[r] = y;
        }
      }
    }

    // Relabel occupied cells to canonical root indices and find spanning / largest
    const rootToCompact = new Int32Array(nextLabel).fill(-1);
    this.clusterSizes = [];
    this.spanningLabel = -1;
    this.largestLabel = -1;
    this.largestSize = 0;
    this.spans = false;
    let compactCount = 0;

    for (let i = 0; i < N; i++) {
      const raw = labels[i];
      if (raw === -1) continue;
      const r = findRoot(raw);
      let cLbl = rootToCompact[r];
      if (cLbl === -1) {
        cLbl = compactCount++;
        rootToCompact[r] = cLbl;
        const sz = compSize[r];
        this.clusterSizes.push(sz);
        const isSpanning = (minY[r] === 0 && maxY[r] === L - 1) || (minX[r] === 0 && maxX[r] === L - 1);
        if (isSpanning && sz > (this.spanningLabel === -1 ? 0 : this.clusterSizes[this.spanningLabel])) {
          this.spanningLabel = cLbl;
          this.spans = true;
        }
        if (sz > this.largestSize) {
          this.largestSize = sz;
          this.largestLabel = cLbl;
        }
      }
      labels[i] = cLbl;
    }

    this.numClusters = compactCount;
  }

  render(ctx, width, height, palette) {
    const L = this.L;
    const cellW = width / L;
    const cellH = height / L;
    const labels = this.labels;
    const sizes = this.clusterSizes;

    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, width, height);

    const highlightLabel = this.spanningLabel !== -1 ? this.spanningLabel : this.largestLabel;

    for (let y = 0; y < L; y++) {
      for (let x = 0; x < L; x++) {
        const lbl = labels[y * L + x];
        if (lbl === -1) continue;

        if (lbl === this.spanningLabel) {
          ctx.fillStyle = palette.spanning;
        } else if (lbl === highlightLabel) {
          ctx.fillStyle = palette.largest;
        } else {
          const sz = sizes[lbl];
          ctx.fillStyle = sz > 12 ? palette.mediumCluster : palette.smallCluster;
        }

        const gap = cellW > 4 ? 0.6 : 0;
        ctx.fillRect(
          x * cellW + gap * 0.5,
          y * cellH + gap * 0.5,
          Math.max(1, cellW - gap),
          Math.max(1, cellH - gap)
        );
      }
    }
  }

  getMetrics() {
    return [
      { label: "p (OCC)", value: this.p.toFixed(3) },
      { label: "S_max / N", value: (this.largestSize / this.N).toFixed(3) },
      { label: "CLUSTERS", value: String(this.numClusters) },
      {
        label: "SPANNING",
        value: this.spans ? "PERCOLATING" : "SUBCRITICAL",
        highlight: this.spans
      }
    ];
  }
}

class SirwOdeSim {
  constructor() {
    this.betaW = 0.38; // Environmental reservoir transmission rate
    this.delta = 0.25; // Pathogen decay rate in wastewater
    this.seasonality = 0.25; // Rainfall / environmental forcing amplitude
    this.betaI = 0.34; // Direct human-to-human transmission
    this.gamma = 0.20; // Recovery rate
    this.xi = 0.30; // Shedding into wastewater reservoir
    this.tMax = 120;
    this.dt = 0.25;
    this.trajectory = [];
    this.cursor = 0;
    this.solve();
  }

  setParams({ betaW, delta, seasonality }) {
    if (typeof betaW === "number") this.betaW = betaW;
    if (typeof delta === "number") this.delta = delta;
    if (typeof seasonality === "number") this.seasonality = seasonality;
    this.solve();
  }

  randomize() {
    this.cursor = 0;
  }

  derivatives(t, state) {
    const [S, I, R, W] = state;
    const forcing = 1.0 + this.seasonality * Math.sin((2 * Math.PI * t) / 30.0);
    const bI = this.betaI * forcing;
    const bW = this.betaW * forcing;

    const dS = -bI * S * I - bW * S * W;
    const dI = bI * S * I + bW * S * W - this.gamma * I;
    const dR = this.gamma * I;
    const dW = this.xi * I - this.delta * W;
    return [dS, dI, dR, dW];
  }

  solve() {
    const steps = Math.floor(this.tMax / this.dt);
    const traj = [];
    let state = [0.985, 0.015, 0.0, 0.005];
    let t = 0;

    for (let k = 0; k <= steps; k++) {
      traj.push({ t, S: state[0], I: state[1], R: state[2], W: state[3] });
      const k1 = this.derivatives(t, state);
      const s2 = state.map((v, idx) => v + 0.5 * this.dt * k1[idx]);
      const k2 = this.derivatives(t + 0.5 * this.dt, s2);
      const s3 = state.map((v, idx) => v + 0.5 * this.dt * k2[idx]);
      const k3 = this.derivatives(t + 0.5 * this.dt, s3);
      const s4 = state.map((v, idx) => v + this.dt * k3[idx]);
      const k4 = this.derivatives(t + this.dt, s4);

      state = state.map(
        (v, idx) => Math.max(0, v + (this.dt / 6.0) * (k1[idx] + 2 * k2[idx] + 2 * k3[idx] + k4[idx]))
      );
      t += this.dt;
    }

    this.trajectory = traj;
    this.cursor = traj.length;
  }

  step() {
    if (this.cursor < this.trajectory.length) {
      this.cursor = Math.min(this.trajectory.length, this.cursor + 4);
    }
  }

  render(ctx, width, height, palette) {
    const padL = 42;
    const padR = 16;
    const padT = 26;
    const padB = 34;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, width, height);

    // Subtle scientific gridlines
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padT + (plotH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
    }
    for (let i = 0; i <= 6; i++) {
      const x = padL + (plotW * i) / 6;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = palette.axis;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    const data = this.trajectory;
    const maxN = Math.min(this.cursor, data.length);
    if (maxN < 2) return;

    const maxW = Math.max(0.5, ...data.map((d) => d.W));
    const yScaleIW = Math.max(0.55, maxW * 1.1);

    const drawCurve = (getter, maxVal, color, lineWidth = 2, dashed = false) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      if (dashed) ctx.setLineDash([4, 4]);
      ctx.beginPath();
      for (let i = 0; i < maxN; i++) {
        const px = padL + (data[i].t / this.tMax) * plotW;
        const py = padT + plotH - (getter(data[i]) / maxVal) * plotH;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    };

    // Plot S(t), R(t) muted on [0,1], and I(t), W(t) prominently on [0, yScaleIW]
    drawCurve((d) => d.S, 1.0, palette.curveS, 1.4, true);
    drawCurve((d) => d.R, 1.0, palette.curveR, 1.4, true);
    drawCurve((d) => d.W, yScaleIW, palette.curveW, 2.2, false);
    drawCurve((d) => d.I, yScaleIW, palette.curveI, 2.4, false);

    // Axis annotations & Legend
    ctx.fillStyle = palette.text;
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText("t (days)", padL + plotW - 48, padT + plotH + 22);
    ctx.fillText("0", padL - 12, padT + plotH + 4);
    ctx.fillText("1.0", padL - 26, padT + 8);

    // Top-right legend
    const legendItems = [
      { label: "I(t) Infected", color: palette.curveI },
      { label: "W(t) Wastewater", color: palette.curveW },
      { label: "S(t)", color: palette.curveS },
      { label: "R(t)", color: palette.curveR }
    ];
    let lx = padL + 8;
    legendItems.forEach((item) => {
      ctx.fillStyle = item.color;
      ctx.fillRect(lx, 10, 10, 3);
      ctx.fillStyle = palette.text;
      ctx.fillText(item.label, lx + 14, 15);
      lx += ctx.measureText(item.label).width + 26;
    });
  }

  getMetrics() {
    let peakI = 0;
    let peakW = 0;
    for (const d of this.trajectory) {
      if (d.I > peakI) peakI = d.I;
      if (d.W > peakW) peakW = d.W;
    }
    const r0 = (this.betaI + (this.betaW * this.xi) / this.delta) / this.gamma;
    return [
      { label: "R₀ (EFF)", value: r0.toFixed(2), highlight: r0 > 1.0 },
      { label: "I_peak", value: (peakI * 100).toFixed(1) + "%" },
      { label: "W_peak", value: peakW.toFixed(3) },
      { label: "SOLVER", value: "RK4 / RADAU" }
    ];
  }
}

class NavierStokesSim {
  constructor(nx = 96, ny = 68) {
    this.nx = nx;
    this.ny = ny;
    this.dx = 1.0 / nx;
    this.dy = this.dx; // Square cells (lx = 1.0, ly = ny / nx)
    this.rho = 1.0;
    this.nu = 0.0001;
    this.dt = 0.012;
    this.jetStrength = 14.0;
    this.pressureIters = 36;
    this.steps = 0;
    this.maxSpeed = 0;
    this.avgDiv = 0;

    this.u = new Float32Array(ny * (nx + 1));
    this.v = new Float32Array((ny + 1) * nx);
    this.uTmp = new Float32Array(ny * (nx + 1));
    this.vTmp = new Float32Array((ny + 1) * nx);
    this.uHat = new Float32Array(ny * (nx + 1));
    this.vHat = new Float32Array((ny + 1) * nx);
    this.uCorr = new Float32Array(ny * (nx + 1));
    this.vCorr = new Float32Array((ny + 1) * nx);
    this.vAtU = new Float32Array(ny * (nx + 1));
    this.uAtV = new Float32Array((ny + 1) * nx);

    this.uc = new Float32Array(ny * nx);
    this.vc = new Float32Array(ny * nx);
    this.pressure = new Float32Array(ny * nx);
    this.rhs = new Float32Array(ny * nx);
    this.dye = new Float32Array(ny * nx);
    this.dyeTmp = new Float32Array(ny * nx);

    // Offscreen image buffer for crisp fluid dye rendering
    this._offCanvas = null;
    this._offCtx = null;
    this._imgData = null;

    this.randomize();
  }

  randomize() {
    this.u.fill(0);
    this.v.fill(0);
    this.pressure.fill(0);
    this.dye.fill(0);
    this.steps = 0;
    this.maxSpeed = 0;
    this.avgDiv = 0;
    // Seed initial opposing dye jet puffs immediately
    this._injectJets();
  }

  setParams({ jetStrength, nu }) {
    if (typeof jetStrength === "number") this.jetStrength = jetStrength;
    if (typeof nu === "number") this.nu = nu;
  }

  _injectJets() {
    const { nx, ny, dt } = this;
    const midY = (ny / 2) | 0;
    const hw = 4;
    const force = this.jetStrength;

    for (let i = midY - hw; i < midY + hw; i++) {
      if (i <= 0 || i >= ny - 1) continue;
      // Left nozzle (+u) & Right nozzle (-u)
      for (let j = 2; j < 5; j++) {
        this.u[i * (nx + 1) + j] += force * dt;
        this.dye[i * nx + j] = 1.0;
      }
      for (let j = nx - 5; j < nx - 2; j++) {
        this.u[i * (nx + 1) + j + 1] -= force * dt;
        this.dye[i * nx + j] = 0.78;
      }
    }

    // Slight vertical symmetry-breaking perturbation near center (matches main.py)
    if (this.steps < 80) {
      const cx = (nx / 2) | 0;
      for (let i = midY - 2; i <= midY + 2; i++) {
        for (let j = cx - 2; j <= cx + 2; j++) {
          this.v[i * nx + j] += 2.2 * dt;
        }
      }
    }
  }

  injectPointerImpulse(nxCoord, nyCoord, dxNorm, dyNorm) {
    const cx = Math.floor(nxCoord * this.nx);
    const cy = Math.floor(nyCoord * this.ny);
    const radius = 4;
    const fx = dxNorm * 35.0;
    const fy = dyNorm * 35.0;

    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy > radius * radius) continue;
        const x = cx + dx;
        const y = cy + dy;
        if (x <= 1 || x >= this.nx - 1 || y <= 1 || y >= this.ny - 1) continue;
        const falloff = 1.0 - Math.sqrt(dx * dx + dy * dy) / (radius + 0.5);
        this.u[y * (this.nx + 1) + x] += fx * falloff;
        this.v[y * this.nx + x] += fy * falloff;
        this.dye[y * this.nx + x] = Math.min(1.0, this.dye[y * this.nx + x] + 0.85 * falloff);
      }
    }
  }

  _checkBoundaries() {
    const { nx, ny, u, v } = this;
    for (let i = 0; i < ny; i++) {
      u[i * (nx + 1)] = 0.0;
      u[i * (nx + 1) + nx] = 0.0;
    }
    for (let j = 0; j < nx; j++) {
      v[j] = 0.0;
      v[ny * nx + j] = 0.0;
    }
  }

  _sample(field, nxF, nyF, x, y, x0, y0) {
    const dx = this.dx;
    let gx = (x - x0) / dx;
    let gy = (y - y0) / dx;
    if (gx < 0) gx = 0;
    else if (gx > nxF - 1.00001) gx = nxF - 1.00001;
    if (gy < 0) gy = 0;
    else if (gy > nyF - 1.00001) gy = nyF - 1.00001;

    const j0 = gx | 0;
    const i0 = gy | 0;
    const tx = gx - j0;
    const ty = gy - i0;

    const idx00 = i0 * nxF + j0;
    const idx01 = idx00 + 1;
    const idx10 = idx00 + nxF;
    const idx11 = idx10 + 1;

    return (
      (1.0 - ty) * ((1.0 - tx) * field[idx00] + tx * field[idx01]) +
      ty * ((1.0 - tx) * field[idx10] + tx * field[idx11])
    );
  }

  _advectField(src, dst, nxF, nyF, uVel, vVel, x0, y0, dt) {
    const dx = this.dx;
    for (let i = 0; i < nyF; i++) {
      const y = y0 + i * dx;
      const row = i * nxF;
      for (let j = 0; j < nxF; j++) {
        const x = x0 + j * dx;
        const idx = row + j;
        const xp = x - uVel[idx] * dt;
        const yp = y - vVel[idx] * dt;
        dst[idx] = this._sample(src, nxF, nyF, xp, yp, x0, y0);
      }
    }
  }

  _advect() {
    const { nx, ny, dx, dt, u, v } = this;

    // Interpolate v at u-faces and u at v-faces
    for (let i = 0; i < ny; i++) {
      const yu = (i + 0.5) * dx;
      for (let j = 0; j < nx + 1; j++) {
        const xu = j * dx;
        this.vAtU[i * (nx + 1) + j] = this._sample(v, nx, ny + 1, xu, yu, 0.5 * dx, 0.0);
      }
    }
    for (let i = 0; i < ny + 1; i++) {
      const yv = i * dx;
      for (let j = 0; j < nx; j++) {
        const xv = (j + 0.5) * dx;
        this.uAtV[i * nx + j] = this._sample(u, nx + 1, ny, xv, yv, 0.0, 0.5 * dx);
      }
    }

    // Cell-centered velocity for dye advection
    for (let i = 0; i < ny; i++) {
      for (let j = 0; j < nx; j++) {
        this.uc[i * nx + j] = 0.5 * (u[i * (nx + 1) + j] + u[i * (nx + 1) + j + 1]);
        this.vc[i * nx + j] = 0.5 * (v[i * nx + j] + v[(i + 1) * nx + j]);
      }
    }

    // Advect dye (semi-Lagrangian)
    this._advectField(this.dye, this.dyeTmp, nx, ny, this.uc, this.vc, 0.5 * dx, 0.5 * dx, dt);
    for (let i = 0; i < this.dye.length; i++) {
      this.dye[i] = this.dyeTmp[i] * 0.996;
    }

    // MacCormack / BFECC advection for u
    let uMin = Infinity,
      uMax = -Infinity;
    for (let i = 0; i < u.length; i++) {
      if (u[i] < uMin) uMin = u[i];
      if (u[i] > uMax) uMax = u[i];
    }
    this._advectField(u, this.uTmp, nx + 1, ny, u, this.vAtU, 0.0, 0.5 * dx, dt);
    this._advectField(this.uTmp, this.uHat, nx + 1, ny, u, this.vAtU, 0.0, 0.5 * dx, -dt);
    for (let i = 0; i < u.length; i++) {
      let c = u[i] + 0.5 * (u[i] - this.uHat[i]);
      if (c < uMin) c = uMin;
      else if (c > uMax) c = uMax;
      this.uCorr[i] = c;
    }
    this._advectField(this.uCorr, u, nx + 1, ny, u, this.vAtU, 0.0, 0.5 * dx, dt);

    // MacCormack / BFECC advection for v
    let vMin = Infinity,
      vMax = -Infinity;
    for (let i = 0; i < v.length; i++) {
      if (v[i] < vMin) vMin = v[i];
      if (v[i] > vMax) vMax = v[i];
    }
    this._advectField(v, this.vTmp, nx, ny + 1, this.uAtV, v, 0.5 * dx, 0.0, dt);
    this._advectField(this.vTmp, this.vHat, nx, ny + 1, this.uAtV, v, 0.5 * dx, 0.0, -dt);
    for (let i = 0; i < v.length; i++) {
      let c = v[i] + 0.5 * (v[i] - this.vHat[i]);
      if (c < vMin) c = vMin;
      else if (c > vMax) c = vMax;
      this.vCorr[i] = c;
    }
    this._advectField(this.vCorr, v, nx, ny + 1, this.uAtV, v, 0.5 * dx, 0.0, dt);

    this._checkBoundaries();
  }

  _diffuse() {
    if (this.nu <= 0) return;
    const { nx, ny, dx, dt, nu, u, v, uTmp, vTmp } = this;
    const alpha = (nu * dt) / (dx * dx);

    uTmp.set(u);
    for (let i = 0; i < ny; i++) {
      const im = i > 0 ? i - 1 : 0;
      const ip = i < ny - 1 ? i + 1 : ny - 1;
      for (let j = 1; j < nx; j++) {
        const idx = i * (nx + 1) + j;
        const lap = uTmp[idx - 1] + uTmp[idx + 1] + uTmp[im * (nx + 1) + j] + uTmp[ip * (nx + 1) + j] - 4.0 * uTmp[idx];
        u[idx] = uTmp[idx] + alpha * lap;
      }
    }

    vTmp.set(v);
    for (let i = 1; i < ny; i++) {
      for (let j = 0; j < nx; j++) {
        const jm = j > 0 ? j - 1 : 0;
        const jp = j < nx - 1 ? j + 1 : nx - 1;
        const idx = i * nx + j;
        const lap = vTmp[i * nx + jm] + vTmp[i * nx + jp] + vTmp[(i - 1) * nx + j] + vTmp[(i + 1) * nx + j] - 4.0 * vTmp[idx];
        v[idx] = vTmp[idx] + alpha * lap;
      }
    }
    this._checkBoundaries();
  }

  _project() {
    const { nx, ny, dx, dt, rho, u, v, pressure, rhs } = this;
    const dx2 = dx * dx;
    const invDx = 1.0 / dx;

    // rhs = (rho / dt) * div(u)
    for (let i = 0; i < ny; i++) {
      for (let j = 0; j < nx; j++) {
        const dudx = (u[i * (nx + 1) + j + 1] - u[i * (nx + 1) + j]) * invDx;
        const dvdy = (v[(i + 1) * nx + j] - v[i * nx + j]) * invDx;
        rhs[i * nx + j] = (rho / dt) * (dudx + dvdy);
      }
    }

    // Red-Black SOR pressure Poisson solver
    const omega = 1.85;
    for (let iter = 0; iter < this.pressureIters; iter++) {
      for (let parity = 0; parity < 2; parity++) {
        for (let i = 0; i < ny; i++) {
          const im = i > 0 ? i - 1 : 0;
          const ip = i < ny - 1 ? i + 1 : ny - 1;
          for (let j = (i + parity) & 1; j < nx; j += 2) {
            const jm = j > 0 ? j - 1 : 0;
            const jp = j < nx - 1 ? j + 1 : nx - 1;
            const idx = i * nx + j;
            const pGs =
              0.25 *
              (pressure[i * nx + jm] +
                pressure[i * nx + jp] +
                pressure[im * nx + j] +
                pressure[ip * nx + j] -
                dx2 * rhs[idx]);
            pressure[idx] = (1.0 - omega) * pressure[idx] + omega * pGs;
          }
        }
      }
    }

    // Subtract pressure gradient
    const scale = (dt / rho) * invDx;
    for (let i = 0; i < ny; i++) {
      for (let j = 1; j < nx; j++) {
        u[i * (nx + 1) + j] -= scale * (pressure[i * nx + j] - pressure[i * nx + j - 1]);
      }
    }
    for (let i = 1; i < ny; i++) {
      for (let j = 0; j < nx; j++) {
        v[i * nx + j] -= scale * (pressure[i * nx + j] - pressure[(i - 1) * nx + j]);
      }
    }
    this._checkBoundaries();
  }

  _computeMetrics() {
    const { nx, ny, dx, u, v } = this;
    let maxS = 0;
    let sumDiv = 0;
    const invDx = 1.0 / dx;

    for (let i = 0; i < ny; i++) {
      for (let j = 0; j < nx; j++) {
        const uc = 0.5 * (u[i * (nx + 1) + j] + u[i * (nx + 1) + j + 1]);
        const vc = 0.5 * (v[i * nx + j] + v[(i + 1) * nx + j]);
        const spd = Math.hypot(uc, vc);
        if (spd > maxS) maxS = spd;
        const div =
          (u[i * (nx + 1) + j + 1] - u[i * (nx + 1) + j]) * invDx +
          (v[(i + 1) * nx + j] - v[i * nx + j]) * invDx;
        sumDiv += Math.abs(div);
      }
    }
    this.maxSpeed = maxS;
    this.avgDiv = sumDiv / (nx * ny);
  }

  step(numSteps = 1) {
    for (let s = 0; s < numSteps; s++) {
      if (this.steps % 420 < 280) {
        this._injectJets();
      }
      this._advect();
      this._diffuse();
      this._project();
      this.steps++;
    }
    this._computeMetrics();
  }

  render(ctx, width, height, palette) {
    const { nx, ny, dye } = this;
    if (!this._offCanvas) {
      this._offCanvas = document.createElement("canvas");
      this._offCanvas.width = nx;
      this._offCanvas.height = ny;
      this._offCtx = this._offCanvas.getContext("2d");
      this._imgData = this._offCtx.createImageData(nx, ny);
    }

    const data = this._imgData.data;
    const isLight = palette.bg === "#f8f6f0";

    for (let i = 0; i < nx * ny; i++) {
      const val = Math.max(0, Math.min(1, dye[i]));
      const p = i * 4;
      if (!isLight) {
        // Dark-lab Magma / Cyan-Amber scientific palette
        const r = Math.min(255, Math.floor(10 + 245 * Math.pow(val, 1.35)));
        const g = Math.min(255, Math.floor(14 + 175 * Math.pow(val, 1.9) + 60 * val * (1 - val)));
        const b = Math.min(255, Math.floor(20 + 210 * Math.pow(val, 0.75) * (1 - 0.55 * val)));
        data[p] = r;
        data[p + 1] = g;
        data[p + 2] = b;
      } else {
        // Light Monograph Cobalt -> Amber ink palette
        data[p] = Math.floor(248 - 170 * val + 40 * val * val);
        data[p + 1] = Math.floor(246 - 165 * val);
        data[p + 2] = Math.floor(240 - 110 * Math.pow(val, 1.4));
      }
      data[p + 3] = 255;
    }

    this._offCtx.putImageData(this._imgData, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this._offCanvas, 0, 0, width, height);
    ctx.restore();
  }

  getMetrics() {
    return [
      { label: "MAX |u|", value: this.maxSpeed.toFixed(2) },
      { label: "⟨|∇·u|⟩", value: this.avgDiv.toExponential(1) },
      { label: "STEPS", value: String(this.steps) },
      { label: "SCHEME", value: "BFECC + SOR", highlight: true }
    ];
  }
}

class NBodyGravitySim {
  constructor(preset = "kepler") {
    this.preset = preset;
    this.G = 1.0;
    this.dt = 0.004;
    this.softening = 0.035;
    this.bodies = [];
    this.E0 = 0;
    this.energyDrift = 0;
    this.angMom = 0;
    this.time = 0;
    this.maxTrail = 90;
    this.loadPreset(preset);
  }

  loadPreset(preset = this.preset) {
    this.preset = preset;
    this.time = 0;
    this.bodies = [];

    if (preset === "figure8") {
      // Chenciner & Montgomery (2000) exact 3-body Figure-8 choreography
      const x1 = 0.97000436;
      const y1 = -0.24308753;
      const vx3 = -0.93240737;
      const vy3 = -0.86473146;
      this.G = 1.0;
      this.softening = 0.005;
      this.dt = 0.003;
      this.bodies = [
        { x: x1, y: y1, vx: -0.5 * vx3, vy: -0.5 * vy3, ax: 0, ay: 0, m: 1.0, role: "primary", trail: [] },
        { x: -x1, y: -y1, vx: -0.5 * vx3, vy: -0.5 * vy3, ax: 0, ay: 0, m: 1.0, role: "accent", trail: [] },
        { x: 0, y: 0, vx: vx3, vy: vy3, ax: 0, ay: 0, m: 1.0, role: "amber", trail: [] }
      ];
    } else if (preset === "binary") {
      this.G = 1.0;
      this.softening = 0.03;
      this.dt = 0.004;
      this.bodies = [
        { x: -0.35, y: 0, vx: 0, vy: -0.84, ax: 0, ay: 0, m: 1.0, role: "amber", trail: [] },
        { x: 0.35, y: 0, vx: 0, vy: 0.84, ax: 0, ay: 0, m: 1.0, role: "accent", trail: [] },
        { x: 0, y: 1.38, vx: -1.16, vy: 0.04, ax: 0, ay: 0, m: 0.015, role: "primary", trail: [] },
        { x: -1.68, y: 0.12, vx: 0.05, vy: -1.03, ax: 0, ay: 0, m: 0.008, role: "muted", trail: [] }
      ];
    } else {
      // Keplerian multi-body system
      this.G = 1.0;
      this.softening = 0.025;
      this.dt = 0.004;
      const M = 2.2;
      const orbiters = [
        { r: 0.48, angle: 0.3, ecc: 0.94, m: 0.004, role: "accent" },
        { r: 0.82, angle: 2.1, ecc: 1.04, m: 0.009, role: "primary" },
        { r: 1.18, angle: 4.0, ecc: 0.96, m: 0.012, role: "amber" },
        { r: 1.54, angle: 5.4, ecc: 1.02, m: 0.006, role: "muted" }
      ];
      this.bodies.push({ x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0, m: M, role: "amber", isStar: true, trail: [] });
      for (const o of orbiters) {
        const v = Math.sqrt((this.G * M) / o.r) * o.ecc;
        this.bodies.push({
          x: o.r * Math.cos(o.angle),
          y: o.r * Math.sin(o.angle),
          vx: -v * Math.sin(o.angle),
          vy: v * Math.cos(o.angle),
          ax: 0,
          ay: 0,
          m: o.m,
          role: o.role,
          trail: []
        });
      }
    }

    this._computeAccelerations();
    const { E, Lz } = this._computeInvariants();
    this.E0 = E;
    this.energyDrift = 0;
    this.angMom = Lz;
  }

  randomize() {
    this.loadPreset(this.preset);
  }

  setParams({ G, dt, preset }) {
    if (preset && preset !== this.preset) {
      this.loadPreset(preset);
      return;
    }
    if (typeof G === "number") this.G = G;
    if (typeof dt === "number") this.dt = dt;
  }

  spawnOrbiter(nx, ny) {
    // Map normalized [0,1] canvas coordinates into world [-1.9, 1.9]
    const scale = 1.9;
    const x = (nx - 0.5) * 2 * scale;
    const y = (ny - 0.5) * 2 * scale;
    const r = Math.hypot(x, y);
    if (r < 0.12) return;

    const centralMass = this.bodies.reduce((acc, b) => acc + b.m, 0);
    const v = Math.sqrt((this.G * Math.max(0.5, centralMass * 0.85)) / r);
    const vx = (-y / r) * v;
    const vy = (x / r) * v;

    if (this.bodies.length >= 16) {
      // Remove oldest non-star orbiter to stay lightweight
      const rmIdx = this.bodies.findIndex((b) => !b.isStar);
      if (rmIdx !== -1) this.bodies.splice(rmIdx, 1);
    }

    this.bodies.push({
      x,
      y,
      vx,
      vy,
      ax: 0,
      ay: 0,
      m: 0.005,
      role: "accent",
      trail: []
    });
    this._computeAccelerations();
    const { E } = this._computeInvariants();
    this.E0 = E;
  }

  _computeAccelerations() {
    const n = this.bodies.length;
    const eps2 = this.softening * this.softening;
    const G = this.G;

    for (let i = 0; i < n; i++) {
      this.bodies[i].ax = 0;
      this.bodies[i].ay = 0;
    }

    for (let i = 0; i < n; i++) {
      const bi = this.bodies[i];
      for (let j = i + 1; j < n; j++) {
        const bj = this.bodies[j];
        const dx = bj.x - bi.x;
        const dy = bj.y - bi.y;
        const r2 = dx * dx + dy * dy + eps2;
        const invR3 = G / (r2 * Math.sqrt(r2));
        const fx = dx * invR3;
        const fy = dy * invR3;
        bi.ax += fx * bj.m;
        bi.ay += fy * bj.m;
        bj.ax -= fx * bi.m;
        bj.ay -= fy * bi.m;
      }
    }
  }

  _computeInvariants() {
    const n = this.bodies.length;
    const eps2 = this.softening * this.softening;
    let K = 0;
    let U = 0;
    let Lz = 0;

    for (let i = 0; i < n; i++) {
      const bi = this.bodies[i];
      K += 0.5 * bi.m * (bi.vx * bi.vx + bi.vy * bi.vy);
      Lz += bi.m * (bi.x * bi.vy - bi.y * bi.vx);
      for (let j = i + 1; j < n; j++) {
        const bj = this.bodies[j];
        const r = Math.sqrt((bj.x - bi.x) ** 2 + (bj.y - bi.y) ** 2 + eps2);
        U -= (this.G * bi.m * bj.m) / r;
      }
    }
    return { E: K + U, Lz };
  }

  step(subSteps = 4) {
    const dt = this.dt;
    const halfDt = 0.5 * dt;

    for (let s = 0; s < subSteps; s++) {
      // Velocity-Verlet symplectic step
      for (const b of this.bodies) {
        b.vx += b.ax * halfDt;
        b.vy += b.ay * halfDt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
      }
      this._computeAccelerations();
      for (const b of this.bodies) {
        b.vx += b.ax * halfDt;
        b.vy += b.ay * halfDt;
      }
      this.time += dt;
    }

    for (const b of this.bodies) {
      b.trail.push([b.x, b.y]);
      if (b.trail.length > this.maxTrail) b.trail.shift();
    }

    const { E, Lz } = this._computeInvariants();
    this.energyDrift = Math.abs(this.E0) > 1e-9 ? Math.abs((E - this.E0) / this.E0) : 0;
    this.angMom = Lz;
  }

  render(ctx, width, height, palette) {
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.5;
    const scale = Math.min(width, height) / 3.9;

    // Subtle polar reference rings
    ctx.save();
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    for (const rUnit of [0.5, 1.0, 1.5]) {
      ctx.beginPath();
      ctx.arc(cx, cy, rUnit * scale, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(width, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, height);
    ctx.stroke();
    ctx.restore();

    const colorMap = {
      amber: palette.spanning,
      accent: palette.largest,
      primary: palette.curveR || "#34d399",
      muted: palette.text
    };

    for (const b of this.bodies) {
      const col = colorMap[b.role] || palette.largest;

      // Trail
      if (b.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = b.isStar ? 1.0 : 1.5;
        ctx.beginPath();
        for (let i = 0; i < b.trail.length; i++) {
          const px = cx + b.trail[i][0] * scale;
          const py = cy + b.trail[i][1] * scale;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Body marker
      const px = cx + b.x * scale;
      const py = cy + b.y * scale;
      const radius = b.isStar ? 7.5 : b.m >= 0.5 ? 5.5 : 3.5;

      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    }
  }

  getMetrics() {
    return [
      { label: "BODIES", value: String(this.bodies.length) },
      { label: "|ΔE / E₀|", value: this.energyDrift.toExponential(1) },
      { label: "L_z", value: this.angMom.toFixed(3) },
      { label: "INTEGRATOR", value: "VERLET", highlight: true }
    ];
  }
}

class WaveInterferenceSim {
  constructor() {
    this.nx = 156;
    this.ny = 110;
    this.wavelength = 22.0; // pixels in simulation grid
    this.separation = 42.0;
    this.phaseDelta = 0.0;
    this.numSources = 2;
    this.omega = 0.18;
    this.t = 0;
    this.maxPsi = 0;
    this._offCanvas = null;
    this._offCtx = null;
    this._imgData = null;
  }

  randomize() {
    this.t = 0;
  }

  setParams({ wavelength, separation, phaseDelta, numSources }) {
    if (typeof wavelength === "number") this.wavelength = wavelength;
    if (typeof separation === "number") this.separation = separation;
    if (typeof phaseDelta === "number") this.phaseDelta = phaseDelta;
    if (typeof numSources === "number") this.numSources = numSources;
  }

  _getSources() {
    const cx = this.nx * 0.5;
    const cy = this.ny * 0.5;
    const halfD = this.separation * 0.5;
    if (this.numSources === 3) {
      return [
        { x: cx - halfD, y: cy + halfD * 0.45, phi: 0 },
        { x: cx + halfD, y: cy + halfD * 0.45, phi: this.phaseDelta },
        { x: cx, y: cy - halfD * 0.85, phi: this.phaseDelta * 0.5 }
      ];
    }
    return [
      { x: cx - halfD, y: cy, phi: 0 },
      { x: cx + halfD, y: cy, phi: this.phaseDelta }
    ];
  }

  step() {
    this.t += 1;
  }

  render(ctx, width, height, palette) {
    const { nx, ny } = this;
    if (!this._offCanvas) {
      this._offCanvas = document.createElement("canvas");
      this._offCanvas.width = nx;
      this._offCanvas.height = ny;
      this._offCtx = this._offCanvas.getContext("2d");
      this._imgData = this._offCtx.createImageData(nx, ny);
    }

    const sources = this._getSources();
    const k = (2.0 * Math.PI) / this.wavelength;
    const phaseT = this.omega * this.t;
    const data = this._imgData.data;
    const isLight = palette.bg === "#f8f6f0";
    let peak = 0;

    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++) {
        let psi = 0;
        for (let s = 0; s < sources.length; s++) {
          const r = Math.hypot(x - sources[s].x, y - sources[s].y);
          const amp = 1.0 / Math.sqrt(r * 0.25 + 1.0);
          psi += amp * Math.cos(k * r - phaseT + sources[s].phi);
        }
        if (Math.abs(psi) > peak) peak = Math.abs(psi);

        const norm = Math.max(-1, Math.min(1, psi * 0.9));
        const p = (y * nx + x) * 4;
        if (!isLight) {
          if (norm >= 0) {
            data[p] = Math.floor(12 + 44 * norm);
            data[p + 1] = Math.floor(19 + 170 * norm);
            data[p + 2] = Math.floor(32 + 216 * norm);
          } else {
            const m = -norm;
            data[p] = Math.floor(12 + 210 * m * 0.75);
            data[p + 1] = Math.floor(19 + 110 * m * 0.65);
            data[p + 2] = Math.floor(32 - 14 * m);
          }
        } else {
          if (norm >= 0) {
            data[p] = Math.floor(248 - 210 * norm);
            data[p + 1] = Math.floor(246 - 150 * norm);
            data[p + 2] = Math.floor(240 - 95 * norm);
          } else {
            const m = -norm;
            data[p] = Math.floor(248 - 40 * m);
            data[p + 1] = Math.floor(246 - 140 * m);
            data[p + 2] = Math.floor(240 - 210 * m);
          }
        }
        data[p + 3] = 255;
      }
    }

    this.maxPsi = peak;
    this._offCtx.putImageData(this._imgData, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this._offCanvas, 0, 0, width, height);

    // Source markers
    const sx = width / nx;
    const sy = height / ny;
    ctx.fillStyle = palette.spanning;
    for (const s of sources) {
      ctx.beginPath();
      ctx.arc(s.x * sx, s.y * sy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  getMetrics() {
    return [
      { label: "λ (GRID)", value: this.wavelength.toFixed(1) },
      { label: "d / λ", value: (this.separation / this.wavelength).toFixed(2) },
      { label: "Δφ (RAD)", value: this.phaseDelta.toFixed(2) },
      { label: "SOURCES", value: String(this.numSources), highlight: true }
    ];
  }
}

window.PhysicsSims = {
  IsingMetropolisSim,
  PercolationSim,
  SirwOdeSim,
  NavierStokesSim,
  NBodyGravitySim,
  WaveInterferenceSim
};
