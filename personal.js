/**
 * Personal Space Controller — Bookshelf, Series & Games w/ Thumbnails, Review Slots & Poetry
 */
document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.SITE_CONFIG || {};
  const data = window.PERSONAL_DATA || { books: [], series: [], games: [], poems: [], openSlots: [] };

  if (cfg.domain) {
    const foot = document.getElementById("footer-domain");
    if (foot) foot.textContent = cfg.domain;
  }

  // Theme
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

  // Fallback typographic cover SVG if remote thumbnail fails
  const makeFallbackCover = (title, subtitle) => {
    const esc = (s) =>
      String(s || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    const words = esc(title).split(" ");
    const lines = [];
    let cur = "";
    for (const w of words) {
      if ((cur + " " + w).trim().length > 16) {
        if (cur) lines.push(cur.trim());
        cur = w;
      } else {
        cur = (cur + " " + w).trim();
      }
    }
    if (cur) lines.push(cur);

    const textEls = lines
      .slice(0, 4)
      .map(
        (ln, idx) =>
          `<text x="20" y="${78 + idx * 24}" fill="#e2e8f0" font-family="Georgia, serif" font-size="16" font-weight="600">${ln}</text>`
      )
      .join("");

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300">
      <rect width="200" height="300" fill="#111827"/>
      <rect x="0" y="0" width="12" height="300" fill="#38bdf8" fill-opacity="0.35"/>
      <rect x="18" y="18" width="164" height="264" fill="none" stroke="#38bdf8" stroke-opacity="0.25"/>
      ${textEls}
      <text x="20" y="255" fill="#94a3b8" font-family="monospace" font-size="11">${esc(subtitle).slice(0, 24)}</text>
    </svg>`;
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  };

  const makeReviewBox = (reviewText) => {
    const box = document.createElement("p");
    if (reviewText && reviewText.trim()) {
      box.className = "review-slot review-filled";
      box.textContent = reviewText.trim();
    } else {
      box.className = "review-slot review-empty";
      box.textContent = "Short review space…";
    }
    return box;
  };

  // Render Bookshelf
  const booksGrid = document.getElementById("books-grid");
  const filterBtns = document.querySelectorAll("[data-book-filter]");

  const updateFilterCounts = () => {
    const counts = {
      all: data.books.length,
      read: data.books.filter((b) => b.status === "read").length,
      reading: data.books.filter((b) => b.status === "reading").length,
      upnext: data.books.filter((b) => b.status === "upnext").length
    };
    filterBtns.forEach((btn) => {
      const k = btn.dataset.bookFilter;
      const base = k === "all" ? "All" : k === "read" ? "Read" : k === "reading" ? "Reading" : "Up Next";
      btn.textContent = `${base} (${counts[k] ?? 0})`;
    });
  };

  const renderBooks = (filter = "all") => {
    if (!booksGrid) return;
    const items = filter === "all" ? data.books : data.books.filter((b) => b.status === filter);
    booksGrid.innerHTML = "";

    items.forEach((book) => {
      const card = document.createElement("article");
      card.className = "book-card";

      const coverWrap = document.createElement("div");
      coverWrap.className = "book-cover-wrap";

      const img = document.createElement("img");
      img.className = "book-cover";
      img.alt = `${book.title} cover`;
      img.loading = "lazy";
      img.referrerPolicy = "no-referrer";
      const primarySrc = book.isbn
        ? `https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg?default=false`
        : book.olid
        ? `https://covers.openlibrary.org/b/olid/${book.olid}-M.jpg?default=false`
        : makeFallbackCover(book.title, book.author);

      let triedOlid = false;
      img.addEventListener("error", () => {
        if (!triedOlid && book.olid && book.isbn) {
          triedOlid = true;
          img.src = `https://covers.openlibrary.org/b/olid/${book.olid}-M.jpg?default=false`;
        } else {
          img.src = makeFallbackCover(book.title, book.author);
        }
      });
      img.src = primarySrc;

      const badge = document.createElement("span");
      badge.className = `book-status book-status-${book.status}`;
      badge.textContent = book.statusLabel;

      coverWrap.append(img, badge);

      const meta = document.createElement("div");
      meta.className = "book-meta";
      const titleEl = document.createElement("h3");
      titleEl.textContent = book.title;
      const authorEl = document.createElement("p");
      authorEl.className = "book-author";
      authorEl.textContent = book.author;
      meta.append(titleEl, authorEl);

      if (book.note) {
        const noteEl = document.createElement("p");
        noteEl.className = "book-note";
        noteEl.textContent = book.note;
        meta.appendChild(noteEl);
      }

      meta.appendChild(makeReviewBox(book.review));
      card.append(coverWrap, meta);
      booksGrid.appendChild(card);
    });
  };

  updateFilterCounts();
  renderBooks("all");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderBooks(btn.dataset.bookFilter);
    });
  });

  // Render Series & Games with Thumbnails & Review Slots
  const renderMediaList = (hostId, items, subKey, isSeries = false) => {
    const host = document.getElementById(hostId);
    if (!host) return;
    host.innerHTML = "";

    items.forEach((item) => {
      const li = document.createElement("li");
      li.className = "media-item media-with-thumb";

      const thumb = document.createElement("img");
      thumb.className = "media-thumb";
      thumb.alt = `${item.title} thumbnail`;
      thumb.loading = "lazy";
      thumb.referrerPolicy = "no-referrer";
      thumb.addEventListener("error", () => {
        thumb.src = makeFallbackCover(item.title, item[subKey]);
      });
      thumb.src = item.thumb || makeFallbackCover(item.title, item[subKey]);

      const body = document.createElement("div");
      body.className = "media-body";

      const topRow = document.createElement("div");
      topRow.className = "media-top";
      const titleGroup = document.createElement("div");
      const strong = document.createElement("strong");
      strong.textContent = item.title;
      const sub = document.createElement("span");
      sub.className = "media-sub";
      sub.textContent = item[subKey] || "";
      titleGroup.append(strong, sub);
      topRow.appendChild(titleGroup);

      if (isSeries && item.pinned) {
        const pin = document.createElement("span");
        pin.className = "lvl lvl-exp";
        pin.textContent = "Pinned Fav";
        topRow.appendChild(pin);
      }

      body.append(topRow, makeReviewBox(item.review));
      li.append(thumb, body);
      host.appendChild(li);
    });
  };

  renderMediaList("series-list", data.series, "kind", true);
  renderMediaList("games-list", data.games, "genre", false);

  // Render Poetry
  const poetryGrid = document.getElementById("poetry-grid");
  if (poetryGrid && Array.isArray(data.poems)) {
    poetryGrid.innerHTML = "";
    data.poems.forEach((poem) => {
      const card = document.createElement("article");
      card.className = "panel-card poem-card";

      const head = document.createElement("div");
      head.className = "panel-head";
      const titleBox = document.createElement("div");
      const kicker = document.createElement("span");
      kicker.className = "project-kind";
      kicker.textContent = poem.tag || "POETRY";
      const h3 = document.createElement("h3");
      h3.textContent = poem.title;
      titleBox.append(kicker, h3);

      const badge = document.createElement("span");
      badge.className = "mono-badge";
      badge.textContent = (poem.lang || "hi").toUpperCase();
      head.append(titleBox, badge);

      const verse = document.createElement("pre");
      verse.className = "poem-verse";
      if (poem.lang) verse.setAttribute("lang", poem.lang);
      verse.textContent = (poem.lines || []).join("\n");

      card.append(head, verse);
      poetryGrid.appendChild(card);
    });

    const addSlot = document.createElement("article");
    addSlot.className = "personal-note-box slot-card poem-slot";
    addSlot.innerHTML = `
      <span class="project-kind">NEXT ENTRY</span>
      <h4>More Poems &amp; Drafts</h4>
      <p>Append new objects to <code>poems</code> in <code>personal-data.js</code> to display additional Hindi or English verses here.</p>
    `;
    poetryGrid.appendChild(addSlot);
  }

  // Render Expandable Open Slots
  const slotsGrid = document.getElementById("open-slots-grid");
  if (slotsGrid && Array.isArray(data.openSlots)) {
    slotsGrid.innerHTML = data.openSlots
      .map(
        (slot) => `
      <article class="personal-note-box slot-card">
        <span class="project-kind">${slot.kicker}</span>
        <h4>${slot.title}</h4>
        <p>${slot.body}</p>
      </article>`
      )
      .join("");
  }
});
