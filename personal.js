/**
 * Personal Space Page Controller — Theme Sync & Config Links
 */
document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.SITE_CONFIG || {};
  if (cfg.domain) {
    const brand = document.getElementById("brand-domain");
    const foot = document.getElementById("footer-domain");
    if (brand) brand.textContent = cfg.domain;
    if (foot) foot.textContent = cfg.domain;
  }
  if (cfg.links && cfg.links.github) {
    const gh = document.getElementById("personal-github-btn");
    if (gh) gh.href = cfg.links.github;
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
});
