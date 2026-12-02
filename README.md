# Manas Anmol — Computational Physics Portfolio (`is-a.dev`)

Personal academic and computational physics portfolio for **Manas Anmol** (BS-MS Physics, Minor: Data Science, IISER Pune).

Features live client-side physics simulation engines built into an interactive **Simulation Kernel**:
1. **2D Ising Model (Metropolis-Hastings MCMC)** — interactive spin lattice with live $|M|/N$, $E/N$, and regime detection around $T_c \approx 2.269$.
2. **2D Site Percolation (BFS Cluster Labeling)** — sweep occupation probability $p$ across $p_c \approx 0.5927$, observe spanning cluster formation, and inspect $S_{\max}/N$.
3. **SIRW Wastewater-Epidemic Model (RK4 ODE Solver)** — coupled $S, I, R, W$ integration with environmental pathogen reservoir and seasonal rainfall forcing.
4. **2D Incompressible Navier-Stokes (Staggered MAC Grid)** — colliding dye jets with BFECC/MacCormack advection, viscous diffusion, and Red-Black SOR pressure projection.

---

## 1. Personalize Your Links (`config.js`)

[`config.js`](config.js) is pre-configured with your GitHub (`https://github.com/MightyManas`) and `manasanmol.is-a.dev`. Double-check your LinkedIn URL slug (`links.linkedin`) before deploying if needed.

---

## 2. GitHub Pages Setup (`MightyManas/ManasAnmol.github.io`)

1. Ensure all files are pushed to the `main` branch of `https://github.com/MightyManas/ManasAnmol.github.io`.
2. In your GitHub repo, go to **Settings → Pages → Build and deployment**:
   - Source: **Deploy from a branch**
   - Branch: `main` / `/ (root)`
   - Click **Save**. (The included `.nojekyll` and `CNAME` files configure GitHub Pages automatically.)

---

## 3. Register Your `is-a.dev` Subdomain

1. Fork [`is-a-dev/register`](https://github.com/is-a-dev/register) on GitHub.
2. Create a file at `domains/manasanmol.json` in your fork:
   ```json
   {
     "owner": {
       "username": "MightyManas",
       "email": "manasanmol77@gmail.com"
     },
     "records": {
       "CNAME": "mightymanas.github.io"
     }
   }
   ```
3. Open a Pull Request to `is-a-dev/register` and wait for automated checks & maintainer approval.
4. Once merged and DNS propagates, enable **Enforce HTTPS** in GitHub repo **Settings → Pages**.
