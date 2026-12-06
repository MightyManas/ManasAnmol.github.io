/**
 * Shared Theme, Config Hydration & KaTeX Helper for static subpages (research.html, about.html)
 */
document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.SITE_CONFIG || {};
  if (cfg.domain) {
    const foot = document.getElementById("footer-domain");
    if (foot) foot.textContent = cfg.domain;
  }
  if (cfg.cvPdf) {
    const cvBtn = document.getElementById("download-cv-btn");
    if (cvBtn) cvBtn.href = cfg.cvPdf;
  }
  if (cfg.links) {
    ["contact-github", "about-github"].forEach((id) => {
      const el = document.getElementById(id);
      if (el && cfg.links.github) el.href = cfg.links.github;
    });
    ["contact-linkedin", "about-linkedin"].forEach((id) => {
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

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
    });
  }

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

  const printBtn = document.getElementById("print-cv-btn");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }
});
