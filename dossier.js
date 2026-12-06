/**
 * Project Dossier Page Controller
 */
document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.SITE_CONFIG || {};
  if (cfg.domain) {
    const brand = document.getElementById("brand-domain");
    const foot = document.getElementById("footer-domain");
    if (brand) brand.textContent = cfg.domain;
    if (foot) foot.textContent = cfg.domain;
  }

  // Theme Manager
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-label");
  const applyTheme = (theme) => {
    root.setAttribute("data-theme", theme);
    localStorage.setItem("portfolio-theme", theme);
    if (themeLabel) themeLabel.textContent = theme === "dark" ? "MONOGRAPH" : "DARK LAB";
  };
  applyTheme(localStorage.getItem("portfolio-theme") || "dark");

  const params = new URLSearchParams(window.location.search);
  const keys = Object.keys(window.DOSSIERS || {});
  const requested = params.get("id");
  const id = window.DOSSIERS && window.DOSSIERS[requested] ? requested : keys[0];
  const d = window.DOSSIERS[id];

  document.title = `${d.title} — Manas Anmol`;
  document.getElementById("dossier-category").textContent = d.category;
  document.getElementById("dossier-title").textContent = d.title;
  document.getElementById("dossier-subtitle").textContent = d.subtitle;
  document.getElementById("dossier-status").textContent = d.status;

  document.getElementById("dossier-tags").innerHTML = d.tags
    .map((t) => `<span class="pill">${t}</span>`)
    .join("");

  const repoBtn = document.getElementById("dossier-repo-btn");
  if (d.repoUrl) {
    repoBtn.href = d.repoUrl;
    repoBtn.hidden = false;
  }

  const labBtn = document.getElementById("dossier-lab-btn");
  if (d.labTarget) {
    labBtn.href = `index.html?sim=${encodeURIComponent(d.labTarget)}#laboratory`;
    labBtn.hidden = false;
  }

  document.getElementById("d-overview").textContent = d.overview;
  document.getElementById("d-motivation").textContent = d.motivation;
  document.getElementById("d-model").textContent = d.model;
  document.getElementById("d-methods").textContent = d.methods;

  document.getElementById("d-equations").innerHTML = d.equations
    .map((eq) => `<div class="equation-box">\\[${eq}\\]</div>`)
    .join("");

  const fillList = (elId, items) => {
    document.getElementById(elId).innerHTML = items.map((item) => `<li>${item}</li>`).join("");
  };
  fillList("d-assumptions", d.assumptions);
  fillList("d-results", d.results);
  fillList("d-limitations", d.limitations);
  fillList("d-references", d.references);

  // KaTeX render
  const renderMath = () => {
    if (typeof window.renderMathInElement === "function") {
      window.renderMathInElement(document.getElementById("dossier-content"), {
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

  // Interactive Plotly figure (only if dossier defines a real scientific plot)
  const figSection = document.getElementById("d-figure-section");
  const plotParams = {};
  const controlsHost = document.getElementById("dossier-plot-controls");

  const drawDossierPlot = () => {
    if (!d.plotConfig) return;
    const plotBox = document.getElementById("dossier-plot");
    if (plotBox && plotBox.textContent.includes("Loading")) {
      plotBox.textContent = "";
    }
    window.SciPlots.renderPlot("dossier-plot", d.plotConfig.type, plotParams).catch(() => {
      if (plotBox) plotBox.textContent = "Interactive plot requires network access to Plotly CDN.";
    });
  };

  if (!d.plotConfig) {
    if (figSection) figSection.hidden = true;
  } else {
    document.getElementById("d-plot-caption").textContent = d.plotConfig.caption;

    (d.plotConfig.controls || []).forEach((ctrl) => {
      plotParams[ctrl.key] = ctrl.value;
      const row = document.createElement("div");
      row.className = "slider-row";

      const label = document.createElement("label");
      label.htmlFor = `dctrl-${ctrl.key}`;
      label.textContent = ctrl.label;

      const valSpan = document.createElement("span");
      valSpan.className = "slider-val";
      valSpan.textContent = ctrl.value.toFixed(2);

      const input = document.createElement("input");
      input.type = "range";
      input.id = `dctrl-${ctrl.key}`;
      input.min = ctrl.min;
      input.max = ctrl.max;
      input.step = ctrl.step;
      input.value = ctrl.value;

      input.addEventListener("input", () => {
        const v = parseFloat(input.value);
        valSpan.textContent = v.toFixed(2);
        plotParams[ctrl.key] = v;
        window.SciPlots.renderPlot("dossier-plot", d.plotConfig.type, plotParams);
      });

      row.append(label, valSpan, input);
      controlsHost.appendChild(row);
    });

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            obs.disconnect();
            drawDossierPlot();
          }
        },
        { rootMargin: "160px" }
      );
      obs.observe(figSection);
    } else {
      drawDossierPlot();
    }
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      drawDossierPlot();
    });
  }

  // Previous / Next dossier links
  const idx = keys.indexOf(id);
  const prevKey = keys[(idx - 1 + keys.length) % keys.length];
  const nextKey = keys[(idx + 1) % keys.length];
  const prevLink = document.getElementById("prev-dossier");
  const nextLink = document.getElementById("next-dossier");
  prevLink.href = `dossier.html?id=${prevKey}`;
  prevLink.textContent = `← ${window.DOSSIERS[prevKey].title}`;
  nextLink.href = `dossier.html?id=${nextKey}`;
  nextLink.textContent = `${window.DOSSIERS[nextKey].title} →`;
});
