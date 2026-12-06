/**
 * Structured Technical Dossiers — Strictly grounded in verified CV, repositories, and real code.
 */
window.DOSSIERS = {
  "navier-stokes": {
    id: "navier-stokes",
    category: "COMPUTATIONAL PROJECT 01 · EULERIAN FLUID DYNAMICS (simu-stuff)",
    title: "2D Incompressible Navier-Stokes Solver",
    subtitle: "Staggered MAC Grid, BFECC/MacCormack Advection & Red-Black SOR Projection",
    status: "Working Solver · Ported to Live Web Kernel",
    tags: ["Python", "NumPy", "MAC Grid", "BFECC Advection", "Red-Black SOR"],
    repoUrl: "",
    labTarget: "fluid",
    overview:
      "An Eulerian 2D incompressible viscous fluid solver written from scratch in Python/NumPy (`simu-stuff/grid.py` and `navier_stokes.py`) using a staggered Marker-and-Cell (MACGrid2D) discretization, simulating opposing colliding dye jets inside a rigid no-flux domain.",
    motivation:
      "Collocated velocity-pressure grids suffer from checkerboard pressure decoupling, and first-order semi-Lagrangian advection introduces heavy numerical dissipation that smears out vortices. Implementing a staggered MAC grid with MacCormack/BFECC error-corrected advection preserves sharper eddies.",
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
      "Produces asymmetric vortex shedding and swirling eddies when opposing horizontal jets collide with a slight vertical symmetry-breaking perturbation (`main.py`).",
      "Red-Black SOR reduces divergence residual ⟨|∇·u|⟩ substantially faster per sweep than standard Jacobi iteration."
    ],
    limitations: [
      "Explicit viscous diffusion and semi-Lagrangian step remain subject to stability constraints at high viscosity or large Δt.",
      "Future work: porting the Red-Black SOR and advection kernels to C++/CUDA for higher-resolution grids."
    ],
    references: [
      "Harlow, F. H., & Welch, J. E. (1965). Numerical calculation of time-dependent viscous incompressible flow of fluid with free surface. Physics of Fluids, 8(12), 2182.",
      "Selle, A., Fedkiw, R., Kim, B., Liu, Y., & Rossignac, J. (2008). An unconditionally stable MacCormack method. J. Sci. Comput., 35, 350–371."
    ]
  },

  sirw: {
    id: "sirw",
    category: "RESEARCH DOSSIER 01 · MS RESEARCH PROJECT (ONGOING)",
    title: "Wastewater-Based Epidemic Modelling (SIRW)",
    subtitle: "SIRW Transmission Dynamics & Parameter Identifiability · IISER Pune",
    status: "Ongoing · MS Research Project",
    tags: ["Python", "SciPy", "Implicit Radau ODE", "Constrained Optimisation", "Sensitivity Analysis"],
    repoUrl: "",
    labTarget: "sirw",
    overview:
      "A mechanistic SIRW compartmental framework studying waterborne disease transmission and the role of wastewater as an environmental pathogen reservoir.",
    motivation:
      "Understanding how environmental pathogen persistence interacts with direct transmission, and determining which biological and epidemiological parameters can be reliably identified from outbreak observations versus constrained using empirical literature values.",
    model:
      "Susceptible S(t), Infected I(t), and Recovered R(t) populations are coupled to an environmental wastewater pathogen concentration W(t). Infected individuals shed pathogen at rate ξ, which decays at rate δ, while rainfall and environmental variability modulate temporal transmission dynamics.",
    equations: [
      "\\frac{dS}{dt} = -\\beta_I S I - \\beta_W S W, \\qquad \\frac{dI}{dt} = \\beta_I S I + \\beta_W S W - \\gamma I",
      "\\frac{dR}{dt} = \\gamma I, \\qquad \\frac{dW}{dt} = \\xi I - \\delta W, \\qquad R_0^{\\text{eff}} = \\frac{\\beta_I}{\\gamma} + \\frac{\\beta_W \\xi}{\\gamma \\delta}"
    ],
    assumptions: [
      "Well-mixed host population with constant total size N = S + I + R over epidemic timescales.",
      "First-order pathogen shedding ξ and environmental decay δ in the wastewater reservoir.",
      "Environmental variability (such as rainfall) enters as temporal forcing on transmission dynamics."
    ],
    methods:
      "Coupled differential equations are formulated and solved in Python/SciPy, comparing numerical ODE solvers and adopting the implicit Radau method for stable integration. Parameters are estimated via constrained optimisation against outbreak data, paired with sensitivity and identifiability analysis.",
    plotConfig: {
      type: "sirw",
      caption: "Live RK4 integration of the coupled SIRW system. Adjust environmental transmission β_W and pathogen decay δ to explore R₀_eff and wastewater load trajectories.",
      controls: [
        { key: "betaW", label: "Environmental Transmission β_W", min: 0.0, max: 0.80, step: 0.02, value: 0.38 },
        { key: "delta", label: "Pathogen Decay Rate δ", min: 0.10, max: 0.60, step: 0.02, value: 0.25 }
      ]
    },
    results: [
      "Investigated parameter identifiability and sensitivity, using empirical literature values to constrain parameters that cannot be reliably estimated from available observations.",
      "Confirmed stable numerical integration across stiff regimes using the implicit Radau ODE solver.",
      "Explored rainfall and environmental variability as drivers of temporal shifts in disease transmission."
    ],
    limitations: [
      "Well-mixed compartmental assumptions simplify spatial sewer-shed heterogeneity.",
      "Ongoing MS research project at IISER Pune."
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
    status: "Completed Study · GitHub Repository",
    tags: ["Python", "PyTorch", "TensorFlow", "SciPy", "NetKet", "Metropolis-Hastings"],
    repoUrl: "https://github.com/MightyManas/NQQs",
    labTarget: "ising",
    overview:
      "Developed Restricted Boltzmann Machine (RBM) neural-network wavefunction representations for quantum spin systems and implemented Variational Monte Carlo (VMC) with Metropolis-Hastings sampling to estimate ground-state energies of the Transverse Field Ising Model (TFIM).",
    motivation:
      "Exact Diagonalisation scales exponentially (2^N) with spin count N. RBM wavefunctions compress quantum state amplitudes into variational parameters, enabling Monte Carlo energy evaluation and optimization for larger spin systems.",
    model:
      "Spin-1/2 chains governed by the Transverse Field Ising Hamiltonian, parameterized by an RBM wavefunction ansatz mapping visible spin configurations σ ∈ {-1, +1}^N through M hidden units.",
    equations: [
      "\\hat{H} = -J\\sum_{i=1}^{N} \\hat{\\sigma}_i^z \\hat{\\sigma}_{i+1}^z - h\\sum_{i=1}^{N} \\hat{\\sigma}_i^x",
      "\\Psi_{\\theta}(\\boldsymbol{\\sigma}) = e^{\\sum_j a_j \\sigma_j} \\prod_{k=1}^{M} 2\\cosh\\!\\left(b_k + \\sum_{j=1}^{N} W_{kj}\\sigma_j\\right)"
    ],
    assumptions: [
      "Sign-positive ground-state wavefunction structure for unfrustrated ferromagnetic TFIM.",
      "Ergodic Metropolis-Hastings sampling distributed according to |Ψ_θ(σ)|²."
    ],
    methods:
      "Implemented in Python (`threespinsystem.py` and `multispinsys.py` in MightyManas/NQQs) using TensorFlow/PyTorch/SciPy. Compared Stochastic Reconfiguration against standard gradient-based optimisation and benchmarked against Exact Diagonalisation.",
    plotConfig: {
      type: "tfim",
      caption: "Exact analytical ground-state energy per spin e₀(h/J) for the 1D TFIM across the quantum critical point at h/J = 1 (Jordan-Wigner solution), used as a reference baseline.",
      controls: [
        { key: "h", label: "Transverse Field h / J", min: 0.0, max: 2.4, step: 0.05, value: 1.0 }
      ]
    },
    results: [
      "Compared approximate neural-network wavefunction energies against Exact Diagonalisation to assess numerical accuracy.",
      "Investigated Stochastic Reconfiguration convergence performance against gradient-based optimisation."
    ],
    limitations: [
      "Stochastic Reconfiguration matrix inversion scales with parameter count without iterative conjugate-gradient solvers.",
      "Real-valued RBM weights are suited to stoquastic/unfrustrated spin Hamiltonians."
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
    subtitle: "Hoshen-Kopelman Cluster Labeling, Directed/Undirected Lattices & Finite-Size Effects",
    status: "Core Study Complete · CUDA Exploration",
    tags: ["C++", "Python", "Hoshen-Kopelman", "Monte Carlo", "CUDA"],
    repoUrl: "https://github.com/MightyManas/Percolation_Python",
    labTarget: "percolation",
    overview:
      "Built computational simulations of directed and undirected site percolation on rectangular lattices to analyse cluster-size distributions, spanning probability, finite-size effects, and critical behavior near occupation probability p_c.",
    motivation:
      "Percolation exhibits a sharp geometric phase transition at p_c where connected clusters span the lattice and correlation lengths diverge. Characterizing finite-size scaling requires efficient cluster labeling across large ensembles.",
    model:
      "Each site on a rectangular L × L lattice is occupied independently with probability p. Connected clusters of occupied sites are tracked to measure the spanning probability, largest cluster fraction, and cluster-size distribution.",
    equations: [
      "P_\\infty(p) \\sim (p - p_c)^{\\beta} \\; (p > p_c), \\qquad \\xi(p) \\sim |p - p_c|^{-\\nu}, \\qquad \\chi(p) \\sim |p - p_c|^{-\\gamma}",
      "p_c^{\\text{site}}(\\square) \\approx 0.592746"
    ],
    assumptions: [
      "Independent Bernoulli site occupation on 2D rectangular grids.",
      "4-neighbor connectivity for undirected site percolation; directional bond/site rules for directed percolation."
    ],
    methods:
      "Implemented Hoshen-Kopelman / Union-Find cluster identification in C++ and Python (`MightyManas/Percolation_Python`), executed parameter sweeps around p_c across multiple lattice dimensions, and explored GPU acceleration with CUDA.",
    plotConfig: {
      type: "percolation-fss",
      caption: "Live Monte Carlo finite-size scaling computed directly in your browser using the Hoshen-Kopelman solver across L = 14, 24, 38 (35 trials per occupation probability p).",
      controls: []
    },
    results: [
      "Analysed cluster-size distributions, spanning probability, and finite-size dependence on lattice dimensions.",
      "Demonstrated transition sharpening around p_c ≈ 0.5927 as lattice size L increases."
    ],
    limitations: [
      "Large-scale ensemble averages require high computational throughput; GPU acceleration with CUDA remains an ongoing exploration (`Percolation_Cuda`)."
    ],
    references: [
      "Stauffer, D., & Aharony, A. (1994). Introduction to Percolation Theory (2nd ed.). Taylor & Francis.",
      "Hoshen, J., & Kopelman, R. (1976). Percolation and cluster distribution. I. Cluster multiple labeling technique. Physical Review B, 14(8), 3438."
    ]
  },

  ninjutsunet: {
    id: "ninjutsunet",
    category: "COMPUTATIONAL PROJECT 02 · COMPUTER VISION (MAY 2026)",
    title: "Ninjutsu-Vision (NinjustsuNet): Hand-Sign CNN",
    subtitle: "13-Class PyTorch Image Classification & Live Webcam Inference",
    status: "Completed Project · GitHub Repository",
    tags: ["Python", "PyTorch", "CNN", "Computer Vision"],
    repoUrl: "https://github.com/MightyManas/NinjustsuNet",
    labTarget: "",
    overview:
      "Developed and trained a convolutional neural network (`NinjustsuNet`) in PyTorch to recognize 12 Naruto hand-seal classes (plus background, 13 classes total) on live webcam feeds with animated jutsu overlays.",
    motivation:
      "Built for an image and video processing course to gain hands-on experience training multi-class CNNs, managing model checkpoints (`final_weights.pth`), and running real-time inference.",
    model:
      "Supervised multi-class Convolutional Neural Network mapping RGB hand-gesture frames to 13 class logits trained with cross-entropy loss.",
    equations: [
      "p_k = \\frac{\\exp(z_k)}{\\sum_{j=1}^{13} \\exp(z_j)}, \\qquad \\mathcal{L}_{\\text{CE}} = -\\sum_{k=1}^{13} y_k \\log p_k"
    ],
    assumptions: [
      "Single dominant hand gesture visible within the webcam frame during inference.",
      "Input normalization matching the training pipeline."
    ],
    methods:
      "Trained a PyTorch CNN on organized training/validation directories, persisted weights (`best_model.pth`, `final_weights.pth`), and built a live webcam sequence-recognition inference script.",
    plotConfig: null,
    results: [
      "Trained and evaluated classification performance on held-out data and analysed model predictions.",
      "Deployed real-time webcam classification triggering sequence-matched overlays."
    ],
    limitations: [
      "Sensitivity to lighting changes and cluttered backgrounds outside the training distribution."
    ],
    references: [
      "LeCun, Y., Bengio, Y., & Hinton, G. (2015). Deep learning. Nature, 521(7553), 436–444."
    ]
  }
};
