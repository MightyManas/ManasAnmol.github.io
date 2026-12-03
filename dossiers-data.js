/**
 * Structured Technical Dossiers — 100% verified content from CV, repositories, and analytical/numerical code.
 */
window.DOSSIERS = {
  sirw: {
    id: "sirw",
    category: "RESEARCH DOSSIER 01 · ONGOING MS RESEARCH PROJECT",
    title: "Wastewater-Based Epidemic Dynamics (SIRW)",
    subtitle: "SIRW Transmission Dynamics, Stability Analysis & Parameter Identifiability · IISER Pune",
    status: "Ongoing · MS Research Project",
    tags: ["Python", "SciPy", "Implicit Radau ODE", "Constrained Optimisation", "Sensitivity Analysis"],
    repoUrl: "",
    labTarget: "sirw",
    overview:
      "Waterborne pathogens such as Vibrio cholerae and norovirus transmit both through direct human-to-human contact and indirectly via contaminated environmental water reservoirs. This ongoing MS research project develops a mechanistic SIRW compartmental framework to model coupled clinical incidence and wastewater pathogen concentrations.",
    motivation:
      "Epidemiological surveillance relying solely on clinical case counts suffers from under-reporting and reporting delays. Incorporating wastewater pathogen measurements provides an aggregated, community-level signal—if the underlying environmental coupling and parameter identifiability structure are mathematically well-characterized.",
    model:
      "The population is partitioned into Susceptible S(t), Infected I(t), and Recovered R(t) compartments coupled to an environmental/wastewater pathogen concentration W(t). Infected individuals shed pathogen into the reservoir at rate ξ, where it decays at rate δ. Transmission occurs via direct contact (β_I) and environmental exposure (β_W), optionally modulated by seasonal rainfall forcing.",
    equations: [
      "\\frac{dS}{dt} = -\\beta_I S I - \\beta_W S W, \\qquad \\frac{dI}{dt} = \\beta_I S I + \\beta_W S W - \\gamma I",
      "\\frac{dR}{dt} = \\gamma I, \\qquad \\frac{dW}{dt} = \\xi I - \\delta W, \\qquad R_0^{\\text{eff}} = \\frac{\\beta_I}{\\gamma} + \\frac{\\beta_W \\xi}{\\gamma \\delta}"
    ],
    assumptions: [
      "Well-mixed host population with constant total size N = S + I + R over epidemic timescales.",
      "Linear shedding rate ξ and first-order pathogen decay δ in the environmental reservoir.",
      "Time-dependent environmental variability (e.g. rainfall) enters via periodic or empirical modulation of effective contact rates."
    ],
    methods:
      "Coupled ODEs are integrated in Python/SciPy, comparing explicit Runge-Kutta solvers against the implicit Radau IIA method for stiff parameter regimes (fast environmental turnover δ ≫ γ). Model parameters are estimated via constrained numerical optimisation against available outbreak data, while unidentifiable parameters are constrained using empirical literature bounds and sensitivity sweeps.",
    plotConfig: {
      type: "sirw",
      caption: "Live RK4 numerical integration of the coupled SIRW system. Adjust environmental transmission β_W and pathogen decay δ to observe shifts in R₀_eff and peak wastewater load.",
      controls: [
        { key: "betaW", label: "Environmental Transmission β_W", min: 0.05, max: 0.80, step: 0.02, value: 0.38 },
        { key: "delta", label: "Pathogen Decay Rate δ", min: 0.10, max: 0.60, step: 0.02, value: 0.25 }
      ]
    },
    results: [
      "Demonstrated how non-identifiability arises between shedding (ξ) and environmental transmission (β_W) when only clinical incidence or uncalibrated wastewater series are observed.",
      "Confirmed numerical stability advantage of implicit Radau integration over explicit schemes across stiff decay-rate regimes.",
      "Characterized qualitative outbreak timing sensitivity under rainfall-driven transmission variability."
    ],
    limitations: [
      "Well-mixed assumption neglects spatial sewer-shed topology and heterogeneous travel times.",
      "Ongoing work: systematic structural/practical identifiability quantification (profile likelihoods) and multi-site empirical benchmarking."
    ],
    references: [
      "Tien, J. H., & Earn, D. J. D. (2010). Multiple transmission pathways and disease dynamics in a waterborne pathogen model. Bulletin of Mathematical Biology, 72(6), 1506–1533.",
      "Hairer, E., & Wanner, G. (1996). Solving Ordinary Differential Equations II: Stiff and Differential-Algebraic Problems (Radau IIA)."
    ]
  },

  nqs: {
    id: "nqs",
    category: "RESEARCH DOSSIER 02 · MANY-BODY QUANTUM SYSTEMS",
    title: "Neural Quantum States & Variational Monte Carlo",
    subtitle: "RBM Wavefunctions, Stochastic Reconfiguration & Exact Diagonalisation Benchmarking",
    status: "Completed Core Study · GitHub Repository Available",
    tags: ["Python", "PyTorch", "TensorFlow", "SciPy", "NetKet", "Metropolis-Hastings"],
    repoUrl: "https://github.com/MightyManas/NQQs",
    labTarget: "ising",
    overview:
      "Many-body quantum spin Hamiltonians live in a Hilbert space whose dimension grows exponentially as 2^N with particle count N. This project implements Restricted Boltzmann Machine (RBM) neural-network wavefunctions trained via Variational Monte Carlo (VMC) to approximate ground states of quantum spin chains, including the Transverse Field Ising Model (TFIM).",
    motivation:
      "Exact Diagonalisation (ED) becomes intractable beyond ~20–24 spins. Neural Quantum States (Carleo & Troyer, 2017) compress the exponentially large wavefunction amplitude table into a compact set of variational parameters θ, enabling Monte Carlo estimation of ground-state energies and observables.",
    model:
      "We consider spin-1/2 chains governed by the 1D Transverse Field Ising Hamiltonian with periodic boundary conditions. The RBM ansatz maps visible spin configurations σ ∈ {-1, +1}^N through hidden units h ∈ {-1, +1}^M (hidden-unit density α = M/N), yielding an analytical log-amplitude after tracing out the hidden layer.",
    equations: [
      "\\hat{H} = -J\\sum_{i=1}^{N} \\hat{\\sigma}_i^z \\hat{\\sigma}_{i+1}^z - h\\sum_{i=1}^{N} \\hat{\\sigma}_i^x",
      "\\Psi_{\\theta}(\\boldsymbol{\\sigma}) = e^{\\sum_j a_j \\sigma_j} \\prod_{k=1}^{M} 2\\cosh\\!\\left(b_k + \\sum_{j=1}^{N} W_{kj}\\sigma_j\\right), \\qquad E_{\\text{loc}}(\\boldsymbol{\\sigma}) = \\sum_{\\boldsymbol{\\sigma}'} H_{\\boldsymbol{\\sigma}\\boldsymbol{\\sigma}'}\\frac{\\Psi_{\\theta}(\\boldsymbol{\\sigma}')}{\\Psi_{\\theta}(\\boldsymbol{\\sigma})}"
    ],
    assumptions: [
      "Real/sign-positive ground-state structure for unfrustrated ferromagnetic TFIM (Marshal sign / Perron-Frobenius).",
      "Ergodic single-spin-flip Metropolis-Hastings Markov chain sampling distributed as |Ψ_θ(σ)|²."
    ],
    methods:
      "Implemented in Python using PyTorch, TensorFlow, and SciPy (`threespinsystem.py` and `multispinsys.py` in MightyManas/NQQs). Variational parameters are updated both with standard gradient descent and Stochastic Reconfiguration (SR / quantum natural gradient via the quantum Fisher information matrix S_kl), benchmarked against Exact Diagonalisation for small N.",
    plotConfig: {
      type: "tfim",
      caption: "Exact analytical ground-state energy per spin e₀(h/J) for the 1D TFIM across the quantum phase transition at h/J = 1 (Jordan-Wigner solution). Use the slider to inspect the local field ratio.",
      controls: [
        { key: "h", label: "Transverse Field h / J", min: 0.0, max: 2.4, step: 0.05, value: 1.0 }
      ]
    },
    results: [
      "Verified variational ground-state energies against Exact Diagonalisation on small spin systems (`threespinsystem.py`, `N=10` chains in `multispinsys.py`).",
      "Observed improved optimisation stability and faster convergence using Stochastic Reconfiguration compared with vanilla gradient descent.",
      "Generated energy convergence diagnostics (Figure_1–Figure_6 in repository)."
    ],
    limitations: [
      "Stochastic Reconfiguration requires inverting an N_params × N_params covariance matrix S, scaling cubically without iterative CG solvers.",
      "Future work: complex-valued RBM weights for frustrated Hamiltonians and scaling larger lattices with NetKet/JAX."
    ],
    references: [
      "Carleo, G., & Troyer, M. (2017). Solving the quantum many-body problem with artificial neural networks. Science, 355(6325), 602–606.",
      "Pfeuty, P. (1970). The one-dimensional Ising model with a transverse field. Annals of Physics, 57(1), 79–90."
    ]
  },

  percolation: {
    id: "percolation",
    category: "RESEARCH DOSSIER 03 · STATISTICAL MECHANICS",
    title: "Percolation Theory & Criticality Analysis",
    subtitle: "Hoshen-Kopelman Cluster Labeling, Directed/Undirected Lattices & Finite-Size Scaling",
    status: "Core Study Complete · CUDA Kernel Exploration Ongoing",
    tags: ["C++", "Python", "Hoshen-Kopelman", "Monte Carlo", "CUDA (Exploring)"],
    repoUrl: "https://github.com/MightyManas/Percolation_Python",
    labTarget: "percolation",
    overview:
      "Percolation theory provides a clean geometric setting for continuous phase transitions and critical phenomena. This project implements undirected and directed site percolation on 2D rectangular lattices using Union-Find / Hoshen-Kopelman cluster tracking to investigate spanning probabilities, cluster-size distributions, and finite-size scaling near p_c.",
    motivation:
      "Near the critical occupation probability p_c, correlation lengths diverge and clusters exhibit scale-invariant fractal geometry. Extracting accurate critical behavior requires large lattice sizes L and ensemble averaging over many Monte Carlo realizations.",
    model:
      "Each site on an L × L lattice is independently occupied with probability p ∈ [0, 1]. Adjacent occupied sites belong to the same connected cluster (4-neighbor von Neumann neighborhood for isotropic percolation, or oriented downward edges for directed percolation). A spanning cluster connects opposite boundaries.",
    equations: [
      "P_\\infty(p) \\sim (p - p_c)^{\\beta} \\; (p > p_c), \\qquad \\xi(p) \\sim |p - p_c|^{-\\nu}, \\qquad \\chi(p) \\sim |p - p_c|^{-\\gamma}",
      "p_c^{\\text{site}}(\\square) \\approx 0.592746, \\qquad \\langle s \\rangle \\sim L^{\\gamma / \\nu} \\text{ at } p = p_c"
    ],
    assumptions: [
      "Independent Bernoulli site occupation (no spatial correlations in site thresholds).",
      "Free/open boundary conditions along at least one axis to define top-to-bottom or left-to-right spanning."
    ],
    methods:
      "Implemented the Hoshen-Kopelman single-pass cluster labeling algorithm with Union-Find path compression and union-by-size (Python & C++). Executed systematic parameter sweeps in p across multiple lattice dimensions L to measure finite-size transition sharpening. Early GPU correlation-kernel exploration is tracked separately in Percolation_Cuda.",
    plotConfig: {
      type: "percolation-fss",
      caption: "Live Monte Carlo finite-size scaling computed directly in your browser using the Hoshen-Kopelman solver across L = 14, 24, 38 (35 trials per occupation probability p).",
      controls: []
    },
    results: [
      "Implemented isotropic and directed site percolation simulations with cluster-size distribution and spanning probability observables (`Percolation_Python`).",
      "Observed characteristic sharpening of the spanning transition curve P_span(p) around p_c ≈ 0.5927 as lattice size L increases.",
      "Documented theoretical exponents (β, γ, ν) following Stauffer & Aharony."
    ],
    limitations: [
      "Single-threaded Python sweeps scale slowly for L > 256; C++ Union-Find substantially improves throughput.",
      "Ongoing: writing parallel GPU correlation-function kernels (`Percolation_Cuda`, currently early-stage)."
    ],
    references: [
      "Stauffer, D., & Aharony, A. (1994). Introduction to Percolation Theory (2nd ed.). Taylor & Francis.",
      "Hoshen, J., & Kopelman, R. (1976). Percolation and cluster distribution. I. Cluster multiple labeling technique. Physical Review B, 14(8), 3438."
    ]
  },

  "navier-stokes": {
    id: "navier-stokes",
    category: "INDEPENDENT PROJECT 01 · COMPUTATIONAL FLUID DYNAMICS",
    title: "2D Incompressible Navier-Stokes Solver (simu-stuff)",
    subtitle: "Staggered MAC Grid, BFECC/MacCormack Advection & Red-Black SOR Projection",
    status: "Working Solver · Ported to Live Web Kernel",
    tags: ["Python", "NumPy", "MAC Grid", "BFECC Advection", "Red-Black SOR"],
    repoUrl: "",
    labTarget: "fluid",
    overview:
      "An Eulerian 2D incompressible viscous fluid solver written from scratch using a staggered Marker-and-Cell (MACGrid2D) discretization, simulating opposing colliding dye jets inside a rigid no-flux domain.",
    motivation:
      "Collocated velocity-pressure grids suffer from checkerboard pressure decoupling, and first-order semi-Lagrangian advection introduces heavy numerical dissipation that smears out vortices. Implementing a staggered MAC grid with higher-order MacCormack/BFECC advection preserves crisp eddies.",
    model:
      "The fluid obeys the incompressible Navier-Stokes momentum equations with kinematic viscosity ν and external body force f, coupled to the divergence-free incompressibility constraint and passive scalar dye transport.",
    equations: [
      "\\frac{\\partial \\mathbf{u}}{\\partial t} + (\\mathbf{u}\\cdot\\nabla)\\mathbf{u} = -\\frac{1}{\\rho}\\nabla p + \\nu\\nabla^2\\mathbf{u} + \\mathbf{f}, \\qquad \\nabla\\cdot\\mathbf{u} = 0",
      "\\nabla^2 p = \\frac{\\rho}{\\Delta t}\\nabla\\cdot\\mathbf{u}^*, \\qquad \\mathbf{u}^{n+1} = \\mathbf{u}^* - \\frac{\\Delta t}{\\rho}\\nabla p"
    ],
    assumptions: [
      "Constant uniform fluid density ρ = 1.0 (incompressible Newtonian fluid).",
      "Rigid impenetrable domain walls enforcing zero normal boundary velocity (u_wall = 0, v_wall = 0) and homogeneous Neumann pressure BCs."
    ],
    methods:
      "Operator splitting per timestep: (1) external jet forcing, (2) MacCormack / BFECC error-corrected semi-Lagrangian advection (forward + backward trace with min/max limiter), (3) explicit Laplacian viscous diffusion, and (4) Red-Black Gauss-Seidel Successive Over-Relaxation (SOR) solving the pressure Poisson equation before projecting velocity onto the divergence-free subspace.",
    plotConfig: {
      type: "ns-sor",
      caption: "Live Red-Black SOR pressure-Poisson convergence measured on a 48×34 staggered MAC grid: mean velocity divergence residual ⟨|∇·u|⟩ vs. number of Red-Black SOR sweeps.",
      controls: []
    },
    results: [
      "Produces asymmetric vortex shedding and Kelvin-Helmholtz swirls when opposing horizontal jets collide with a slight vertical symmetry-breaking perturbation.",
      "Red-Black SOR reduces divergence residual ⟨|∇·u|⟩ orders of magnitude faster per sweep than standard Jacobi iteration."
    ],
    limitations: [
      "Explicit viscous diffusion and semi-Lagrangian step remain subject to stability constraints at high viscosity or large Δt.",
      "Future work: porting the Red-Black SOR and advection kernels to C++/CUDA for 512×512+ real-time grids."
    ],
    references: [
      "Harlow, F. H., & Welch, J. E. (1965). Numerical calculation of time-dependent viscous incompressible flow of fluid with free surface. Physics of Fluids, 8(12), 2182.",
      "Selle, A., Fedkiw, R., Kim, B., Liu, Y., & Rossignac, J. (2008). An unconditionally stable MacCormack method. J. Sci. Comput., 35, 350–371."
    ]
  },

  cosmology: {
    id: "cosmology",
    category: "INDEPENDENT PROJECT 02 · SPACE SCIENCE & COSMOLOGY",
    title: "Inflation, Primordial Fluctuations & Primordial Black Holes",
    subtitle: "PH4213 Cosmology Analysis · Gaussian Tail Collapse & End-of-Inflation Probes (Spring 2026)",
    status: "Completed Coursework Presentation · PH4213",
    tags: ["Space Science", "Cosmology", "Inflation", "Primordial Black Holes", "LaTeX / Beamer"],
    repoUrl: "",
    labTarget: "nbody",
    overview:
      "A theoretical and phenomenological study (prepared for PH4213 Cosmology, Spring 2026) examining how quantum fluctuations during cosmic inflation seed large-scale structure and—under enhanced small-scale power—can collapse upon horizon re-entry into Primordial Black Holes (PBHs).",
    motivation:
      "Cosmic inflation resolves the flatness and horizon puzzles while naturally generating nearly scale-invariant curvature perturbations. However, late-inflationary features can amplify small-scale density fluctuations δ, creating PBH populations relevant to dark-matter bounds and early high-redshift supermassive objects (including JWST 'little red dots').",
    model:
      "During slow-roll inflation, vacuum quantum fluctuations of the inflaton field are stretched beyond the Hubble horizon H⁻¹ and freeze out as classical curvature perturbations ζ. On sub-horizon scales after inflation, regions exceeding a critical overdensity threshold δ_c collapse directly into black holes with mass comparable to the horizon mass M_H.",
    equations: [
      "\\mathcal{P}_\\zeta(k) \\simeq \\frac{1}{2\\epsilon M_{\\text{Pl}}^2}\\left(\\frac{H}{2\\pi}\\right)^2, \\qquad \\beta(M) = \\int_{\\delta_c}^{\\infty} P(\\delta)\\,d\\delta \\simeq \\frac{1}{2}\\operatorname{erfc}\\!\\left(\\frac{\\delta_c}{\\sqrt{2}\\,\\sigma(M)}\\right)"
    ],
    assumptions: [
      "Approximately Gaussian probability distribution P(δ) for smoothed horizon-scale density contrast in the baseline Press-Schechter estimate.",
      "Radiation-dominated collapse threshold δ_c ≈ 0.45."
    ],
    methods:
      "Synthesized inflationary perturbation theory (slow-roll parameters, horizon exit/re-entry) and Press-Schechter PBH mass-fraction scaling, examining end-of-inflation spectral enhancements and observational constraints (`PPT.tex`, Spring 2026).",
    plotConfig: {
      type: "pbh",
      caption: "Press-Schechter PBH collapse fraction β(M) versus fluctuation RMS amplitude σ(M), illustrating extreme exponential sensitivity to the collapse threshold δ_c.",
      controls: [
        { key: "deltaC", label: "Collapse Threshold δ_c", min: 0.30, max: 0.65, step: 0.01, value: 0.45 }
      ]
    },
    results: [
      "Demonstrated why CMB-scale fluctuation amplitudes (σ ~ 10⁻⁵) yield negligible PBH formation, whereas enhanced end-of-inflation peaks (σ ~ 0.05–0.1) dramatically raise β(M).",
      "Connected theoretical PBH formation windows to modern observational probes."
    ],
    limitations: [
      "Baseline Gaussian approximation ignores primordial non-Gaussianity, which significantly alters tail probabilities.",
      "Future work: numerical integration of the Mukhanov-Sasaki equation for specific ultra-slow-roll inflaton potentials."
    ],
    references: [
      "Guth, A. H. (1981). Inflationary universe: A possible solution to the horizon and flatness problems. Physical Review D, 23(2), 347.",
      "Carr, B. J. (1975). The primordial black hole mass spectrum. The Astrophysical Journal, 201, 1–19."
    ]
  },

  ninjutsunet: {
    id: "ninjutsunet",
    category: "INDEPENDENT PROJECT 03 · COMPUTER VISION & DEEP LEARNING",
    title: "Ninjutsu-Vision (NinjustsuNet): Real-Time Hand-Sign CNN",
    subtitle: "13-Class PyTorch Image Classification & Live Webcam Sequence Inference (May 2026)",
    status: "Completed Course Project · GitHub Repository Available",
    tags: ["Python", "PyTorch", "CNN", "OpenCV", "Computer Vision"],
    repoUrl: "https://github.com/MightyManas/NinjustsuNet",
    labTarget: "",
    overview:
      "A real-time computer vision pipeline built in PyTorch that classifies 12 distinct hand-seal classes (plus background, 13 classes total) from live webcam frames and triggers sequence-matched visual overlays.",
    motivation:
      "Built for an Image and Video Processing course to explore end-to-end supervised CNN training, checkpoint management (`final_weights.pth`), and low-latency frame-by-frame inference under real webcam conditions.",
    model:
      "Input RGB frames are preprocessed and passed through a trained Convolutional Neural Network producing class logits z_k across 13 categories, mapped to class probabilities via softmax and filtered by confidence thresholding and temporal sequence matching.",
    equations: [
      "p_k = \\frac{\\exp(z_k / T)}{\\sum_{j=1}^{13} \\exp(z_j / T)}, \\qquad \\mathcal{L}_{\\text{CE}} = -\\sum_{k=1}^{13} y_k \\log p_k"
    ],
    assumptions: [
      "Single dominant hand gesture within the region of interest during live capture.",
      "Consistent frame resolution and normalization matching training preprocessing."
    ],
    methods:
      "Trained a multi-class CNN in PyTorch on partitioned `train` / validation image directories, persisted weights (`best_model.pth`, `final_weights.pth`), and integrated live webcam prediction smoothing.",
    plotConfig: {
      type: "softmax",
      caption: "Interactive Softmax Temperature calibration explorer (illustrative logits). Adjust temperature T to see how logit scaling sharpens or softens predicted class confidence.",
      controls: [
        { key: "temp", label: "Softmax Temperature T", min: 0.3, max: 2.5, step: 0.05, value: 1.0 }
      ]
    },
    results: [
      "Deployed end-to-end 13-class live webcam hand-seal recognition with sequence detection.",
      "Note: Held-out quantitative accuracy/F1 tables are intentionally omitted here until formal test-split metrics are logged in the repository."
    ],
    limitations: [
      "Sensitive to extreme lighting shifts and cluttered backgrounds not present in the training split.",
      "Future work: MediaPipe hand-landmark pre-cropping and confusion-matrix evaluation logging."
    ],
    references: [
      "LeCun, Y., Bengio, Y., & Hinton, G. (2015). Deep learning. Nature, 521(7553), 436–444."
    ]
  }
};
