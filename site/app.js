(() => {
  const RAW_FEED_URL =
    "https://raw.githubusercontent.com/jinsu-2005/web2dock-catalog/main/catalog.json";
  const DEEP_LINK = `web2dock://catalog?url=${encodeURIComponent(RAW_FEED_URL)}`;
  const REPO_URL = "https://github.com/jinsu-2005/web2dock-catalog";

  const getPageSize = () => (window.innerWidth <= 768 ? 6 : 9);

  const state = {
    catalog: null,
    categoriesById: new Map(),
    categoryId: "all",
    query: "",
    featuredOnly: false,
    sort: "priority",
    visibleCount: getPageSize(),
  };

  const els = {
    themeToggle: document.getElementById("themeToggle"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    mobileNav: document.getElementById("mobileNav"),
    catalogTitle: document.getElementById("catalogTitle"),
    catalogAuthor: document.getElementById("catalogAuthor"),
    catalogUpdated: document.getElementById("catalogUpdated"),
    schemaBadge: document.getElementById("schemaBadge"),
    statApps: document.getElementById("statApps"),
    statCategories: document.getElementById("statCategories"),
    statMirrors: document.getElementById("statMirrors"),
    catalogToggleMeta: document.getElementById("catalogToggleMeta"),
    toggleCatalogBtn: document.getElementById("toggleCatalogBtn"),
    catalogContent: document.getElementById("catalogContent"),
    searchInput: document.getElementById("searchInput"),
    featuredOnlyBtn: document.getElementById("featuredOnlyBtn"),
    sortSelect: document.getElementById("sortSelect"),
    categoryBar: document.getElementById("categoryBar"),
    resultsCount: document.getElementById("resultsCount"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    catalogGrid: document.getElementById("catalogGrid"),
    loadMoreWrap: document.getElementById("loadMoreWrap"),
    loadMoreBtn: document.getElementById("loadMoreBtn"),
    showLessBtn: document.getElementById("showLessBtn"),
    emptyState: document.getElementById("emptyState"),
    emptyResetBtn: document.getElementById("emptyResetBtn"),
    errorState: document.getElementById("errorState"),
    errorMessage: document.getElementById("errorMessage"),
    retryLoadBtn: document.getElementById("retryLoadBtn"),
    copyFeedBtn: document.getElementById("copyFeedBtn"),
    copyRawInlineBtn: document.getElementById("copyRawInlineBtn"),
    copyDeepLinkBtn: document.getElementById("copyDeepLinkBtn"),
    downloadJsonLink: document.getElementById("downloadJsonLink"),
    detailModal: document.getElementById("detailModal"),
    closeDetailModal: document.getElementById("closeDetailModal"),
    detailIcon: document.getElementById("detailIcon"),
    detailTitle: document.getElementById("detailTitle"),
    detailCategory: document.getElementById("detailCategory"),
    detailBody: document.getElementById("detailBody"),
    builderModal: document.getElementById("builderModal"),
    openBuilderBtn: document.getElementById("openBuilderBtn"),
    openBuilderHero: document.getElementById("openBuilderHero"),
    closeBuilderModal: document.getElementById("closeBuilderModal"),
    builderForm: document.getElementById("builderForm"),
    builderOutput: document.getElementById("builderOutput"),
    builderError: document.getElementById("builderError"),
    copyBuilderJson: document.getElementById("copyBuilderJson"),
    openPrefilledIssue: document.getElementById("openPrefilledIssue"),
    fName: document.getElementById("fName"),
    fId: document.getElementById("fId"),
    fUrl: document.getElementById("fUrl"),
    fCategory: document.getElementById("fCategory"),
    fMirrors: document.getElementById("fMirrors"),
    fSchedule: document.getElementById("fSchedule"),
    fBadges: document.getElementById("fBadges"),
    fPriority: document.getElementById("fPriority"),
    fFeatured: document.getElementById("fFeatured"),
    toast: document.getElementById("toast"),
  };

  let toastTimer = null;

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2400);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const temp = document.createElement("textarea");
      temp.value = text;
      temp.setAttribute("readonly", "");
      temp.style.position = "absolute";
      temp.style.left = "-9999px";
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      document.body.removeChild(temp);
      showToast(successMsg);
    }
  }

  function safeUrl(value) {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      const parsed = new URL(value.trim());
      return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : null;
    } catch {
      return null;
    }
  }

  function getHost(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return url;
    }
  }

  function getFaviconCandidates(app) {
    const candidates = [];
    const override = safeUrl(app.faviconOverride);
    if (override) candidates.push(override);
    const host = getHost(app.primaryUrl);
    if (host) {
      candidates.push(`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`);
      candidates.push(`https://icons.duckduckgo.com/ip3/${encodeURIComponent(host)}.ico`);
    }
    return candidates;
  }

  function applyIconFallback(img, candidates, onShow, onExhausted) {
    let idx = 0;
    const tryNext = () => {
      if (idx >= candidates.length) {
        if (onExhausted) onExhausted();
        return;
      }
      img.src = candidates[idx++];
    };
    img.addEventListener("load", () => {
      // Google S2 returns a tiny 16x16 generic globe when no icon exists; try next source.
      const isTinyFallback =
        img.naturalWidth > 0 &&
        img.naturalWidth <= 16 &&
        img.naturalHeight <= 16 &&
        img.src.includes("google.com/s2/favicons") &&
        idx < candidates.length;
      if (isTinyFallback) {
        tryNext();
        return;
      }
      if (img.naturalWidth > 0 && onShow) onShow();
      else tryNext();
    });
    img.addEventListener("error", tryNext);
    tryNext();
  }

  function createAvatar(app, size = 40) {
    const wrap = document.createElement("span");
    wrap.className = "site-avatar";
    wrap.style.width = `${size}px`;
    wrap.style.height = `${size}px`;
    wrap.setAttribute("aria-hidden", "true");

    const fallback = document.createElement("span");
    fallback.className = "site-avatar-fallback";
    fallback.textContent = (app.name || "?").trim().charAt(0).toUpperCase();
    wrap.appendChild(fallback);

    const candidates = getFaviconCandidates(app);
    if (candidates.length > 0) {
      const img = document.createElement("img");
      img.alt = "";
      img.width = size;
      img.height = size;
      img.decoding = "async";
      img.referrerPolicy = "no-referrer";
      img.className = "site-avatar-img";
      applyIconFallback(
        img,
        candidates,
        () => {
          img.classList.add("is-loaded");
          fallback.hidden = true;
        },
        () => {
          img.remove();
          fallback.hidden = false;
        }
      );
      wrap.appendChild(img);
    }
    return wrap;
  }

  function slugify(text) {
    return String(text || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
  }

  // Theme setup
  function initTheme() {
    const saved = localStorage.getItem("web2dock-theme");
    if (saved === "light" || saved === "dark") {
      document.documentElement.dataset.theme = saved;
    }
    els.themeToggle.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      localStorage.setItem("web2dock-theme", next);
    });
  }

  function initMobileNav() {
    els.mobileMenuBtn.addEventListener("click", () => {
      const isOpen = !els.mobileNav.hidden;
      els.mobileNav.hidden = isOpen;
      els.mobileMenuBtn.setAttribute("aria-expanded", String(!isOpen));
    });
    els.mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        els.mobileNav.hidden = true;
        els.mobileMenuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  async function loadCatalog() {
    els.errorState.hidden = true;
    els.emptyState.hidden = true;
    els.catalogGrid.hidden = false;

    const candidates = ["./catalog.json", "../catalog.json", RAW_FEED_URL];
    let lastError = null;

    for (const url of candidates) {
      try {
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!data || !Array.isArray(data.apps)) throw new Error("Invalid catalog schema");
        state.catalog = data;
        if (url === RAW_FEED_URL) {
          els.downloadJsonLink.href = RAW_FEED_URL;
        }
        onCatalogLoaded();
        return;
      } catch (err) {
        lastError = err;
      }
    }

    els.catalogGrid.hidden = true;
    els.errorState.hidden = false;
    els.errorMessage.textContent = `Could not load catalog.json (${lastError?.message || "network error"}).`;
    els.resultsCount.textContent = "Failed to load catalog";
  }

  function onCatalogLoaded() {
    const data = state.catalog;
    const categories = [...(data.categories || [])].sort(
      (a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)
    );
    state.categoriesById = new Map(categories.map((c) => [c.id, c]));

    const apps = data.apps || [];
    const totalMirrors = apps.reduce(
      (sum, app) => sum + (Array.isArray(app.mirrors) ? app.mirrors.length : 0),
      0
    );

    els.catalogTitle.textContent = data.name || "Web2Dock Catalog";
    els.catalogAuthor.textContent = data.author ? `by ${data.author}` : "Community maintained";
    els.catalogUpdated.textContent = data.updatedAt ? `Updated ${data.updatedAt}` : "Live feed";
    els.schemaBadge.textContent = `v${data.schemaVersion || 2}`;
    els.statApps.textContent = String(apps.length);
    els.statCategories.textContent = String(categories.length);
    els.statMirrors.textContent = String(totalMirrors);
    if (els.catalogToggleMeta) {
      els.catalogToggleMeta.textContent = `${apps.length} sites · ${categories.length} categories`;
    }

    renderCategories(categories, apps);
    populateBuilderCategories(categories);
    renderApps();
    updateBuilderPreview();
  }

  function renderCategories(categories, apps) {
    const counts = new Map();
    for (const app of apps) {
      counts.set(app.categoryId, (counts.get(app.categoryId) || 0) + 1);
    }

    els.categoryBar.innerHTML = "";
    const allChip = makeCategoryChip("all", "All sites", apps.length);
    els.categoryBar.appendChild(allChip);

    for (const cat of categories) {
      const label = cat.emoji ? `${cat.emoji} ${cat.title}` : cat.title;
      els.categoryBar.appendChild(makeCategoryChip(cat.id, label, counts.get(cat.id) || 0));
    }
  }

  function makeCategoryChip(id, label, count) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cat-chip${state.categoryId === id ? " active" : ""}`;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(state.categoryId === id));
    btn.dataset.categoryId = id;

    const text = document.createElement("span");
    text.textContent = label;
    const num = document.createElement("span");
    num.className = "cat-count";
    num.textContent = String(count);

    btn.append(text, num);
    btn.addEventListener("click", () => {
      state.categoryId = id;
      state.visibleCount = getPageSize();
      els.categoryBar.querySelectorAll(".cat-chip").forEach((chip) => {
        const active = chip.dataset.categoryId === id;
        chip.classList.toggle("active", active);
        chip.setAttribute("aria-selected", String(active));
      });
      renderApps();
    });
    return btn;
  }

  function getFilteredApps() {
    const apps = state.catalog?.apps || [];
    const q = state.query.trim().toLowerCase();

    const filtered = apps.filter((app) => {
      if (state.categoryId !== "all" && app.categoryId !== state.categoryId) return false;
      if (state.featuredOnly && !app.isFeatured) return false;
      if (!q) return true;
      const cat = state.categoriesById.get(app.categoryId);
      const haystack = [
        app.name,
        app.id,
        app.primaryUrl,
        app.description,
        cat?.title,
        ...(Array.isArray(app.badges) ? app.badges : []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    filtered.sort((a, b) => {
      if (state.sort === "name") return (a.name || "").localeCompare(b.name || "");
      if (state.sort === "mirrors") {
        const ma = Array.isArray(a.mirrors) ? a.mirrors.length : 0;
        const mb = Array.isArray(b.mirrors) ? b.mirrors.length : 0;
        if (mb !== ma) return mb - ma;
      }
      const pa = Number(a.priority || 0);
      const pb = Number(b.priority || 0);
      if (pb !== pa) return pb - pa;
      return (a.name || "").localeCompare(b.name || "");
    });

    return filtered;
  }

  function renderApps() {
    const filtered = getFilteredApps();
    const total = state.catalog?.apps?.length || 0;
    const pageSize = getPageSize();
    const hasFilters = state.categoryId !== "all" || state.featuredOnly || state.query.trim() !== "";

    els.resetFiltersBtn.hidden = !hasFilters;
    els.catalogGrid.innerHTML = "";
    if (filtered.length === 0) {
      els.resultsCount.textContent = `Showing 0 of ${total} sites`;
      els.catalogGrid.hidden = true;
      els.loadMoreWrap.hidden = true;
      els.emptyState.hidden = false;
      return;
    }

    const visible = filtered.slice(0, state.visibleCount);
    const remaining = filtered.length - visible.length;

    els.resultsCount.textContent =
      visible.length === filtered.length && filtered.length === total
        ? `Showing all ${total} sites`
        : `Showing ${visible.length} of ${filtered.length} sites`;

    els.emptyState.hidden = true;
    els.catalogGrid.hidden = false;

    const fragment = document.createDocumentFragment();
    for (const app of visible) {
      fragment.appendChild(createAppCard(app));
    }
    els.catalogGrid.appendChild(fragment);

    const canShowLess = visible.length > pageSize;
    if (remaining > 0 || canShowLess) {
      els.loadMoreWrap.hidden = false;
      els.loadMoreBtn.hidden = remaining <= 0;
      if (remaining > 0) {
        const nextBatch = Math.min(pageSize, remaining);
        els.loadMoreBtn.textContent = `Show ${nextBatch} more (${remaining} left)`;
      }
      els.showLessBtn.hidden = !canShowLess;
    } else {
      els.loadMoreWrap.hidden = true;
    }
  }

  function createAppCard(app) {
    const card = document.createElement("article");
    card.className = "app-card";

    card.appendChild(createAvatar(app, 36));

    const titles = document.createElement("button");
    titles.type = "button";
    titles.className = "app-card-titles";
    titles.addEventListener("click", () => openDetailModal(app));

    const nameRow = document.createElement("div");
    nameRow.className = "app-name-row";
    const name = document.createElement("h3");
    name.className = "app-name";
    name.textContent = app.name || app.id;
    nameRow.appendChild(name);

    if (app.isFeatured) {
      const star = document.createElement("span");
      star.className = "app-featured-dot";
      star.title = "Featured";
      star.setAttribute("aria-label", "Featured");
      nameRow.appendChild(star);
    }

    const meta = document.createElement("div");
    meta.className = "app-host";
    const mirrorCount = Array.isArray(app.mirrors) ? app.mirrors.length : 0;
    const hostText = getHost(app.primaryUrl);
    meta.textContent =
      mirrorCount > 0
        ? `${hostText} · ${mirrorCount} ${mirrorCount === 1 ? "mirror" : "mirrors"}`
        : hostText;

    titles.append(nameRow, meta);
    card.appendChild(titles);

    const actions = document.createElement("div");
    actions.className = "app-card-actions";

    const detailsBtn = document.createElement("button");
    detailsBtn.type = "button";
    detailsBtn.className = "card-icon-btn";
    detailsBtn.setAttribute("aria-label", mirrorCount > 0 ? "View mirrors and details" : "View details");
    detailsBtn.title = mirrorCount > 0 ? `${mirrorCount} mirrors` : "Details";
    detailsBtn.textContent = mirrorCount > 0 ? `+${mirrorCount}` : "•••";
    detailsBtn.addEventListener("click", () => openDetailModal(app));
    actions.appendChild(detailsBtn);

    const primaryHref = safeUrl(app.primaryUrl);
    if (primaryHref) {
      const openBtn = document.createElement("a");
      openBtn.className = "card-btn card-btn-primary";
      openBtn.href = primaryHref;
      openBtn.target = "_blank";
      openBtn.rel = "noopener noreferrer";
      openBtn.textContent = "Open";
      actions.appendChild(openBtn);
    }

    card.appendChild(actions);
    return card;
  }

  function openDetailModal(app) {
    const cat = state.categoriesById.get(app.categoryId);
    els.detailTitle.textContent = app.name || app.id;
    els.detailCategory.textContent = cat ? `${cat.emoji ? cat.emoji + " " : ""}${cat.title}` : app.categoryId;
    const modalCandidates = getFaviconCandidates(app);
    const nextIcon = els.detailIcon.cloneNode(false);
    nextIcon.className = "site-avatar";
    nextIcon.width = 40;
    nextIcon.height = 40;
    nextIcon.alt = "";
    nextIcon.referrerPolicy = "no-referrer";
    els.detailIcon.replaceWith(nextIcon);
    els.detailIcon = nextIcon;
    applyIconFallback(nextIcon, [...modalCandidates, "./assets/icon.png"], null, () => {
      nextIcon.src = "./assets/icon.png";
    });

    els.detailBody.innerHTML = "";

    const list = document.createElement("div");
    list.className = "url-list";

    const primary = safeUrl(app.primaryUrl);
    if (primary) list.appendChild(createUrlRow("Primary", primary));

    if (Array.isArray(app.mirrors)) {
      app.mirrors.forEach((m, i) => {
        const href = safeUrl(m);
        if (href) list.appendChild(createUrlRow(`Mirror ${i + 1}`, href));
      });
    }

    const sched = safeUrl(app.scheduleUrl);
    if (sched) list.appendChild(createUrlRow("Schedule", sched));

    els.detailBody.appendChild(list);

    const actions = document.createElement("div");
    actions.className = "builder-actions";

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "btn btn-secondary btn-sm";
    copyBtn.textContent = "Copy primary URL";
    copyBtn.addEventListener("click", () => copyText(app.primaryUrl, "Primary URL copied"));

    const reportBtn = document.createElement("a");
    reportBtn.className = "btn btn-secondary btn-sm";
    reportBtn.target = "_blank";
    reportBtn.rel = "noopener noreferrer";
    reportBtn.href = `${REPO_URL}/issues/new?template=report-broken-link.yml&title=${encodeURIComponent(
      `Broken link: ${app.name || app.id}`
    )}`;
    reportBtn.textContent = "Report broken link";

    actions.append(copyBtn, reportBtn);
    els.detailBody.appendChild(actions);

    els.detailModal.hidden = false;
    els.closeDetailModal.focus();
  }

  function createUrlRow(label, href) {
    const row = document.createElement("div");
    row.className = "url-item";
    const link = document.createElement("a");
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = href;
    const tag = document.createElement("span");
    tag.className = "url-tag";
    tag.textContent = label;
    row.append(link, tag);
    return row;
  }

  function closeModals() {
    els.detailModal.hidden = true;
    els.builderModal.hidden = true;
  }

  function populateBuilderCategories(categories) {
    els.fCategory.innerHTML = "";
    for (const cat of categories) {
      const opt = document.createElement("option");
      opt.value = cat.id;
      opt.textContent = cat.emoji ? `${cat.emoji} ${cat.title}` : cat.title;
      els.fCategory.appendChild(opt);
    }
  }

  function buildEntryObject() {
    const mirrors = els.fMirrors.value
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    const badges = els.fBadges.value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const entry = {
      id: els.fId.value.trim() || slugify(els.fName.value) || "site_id",
      primaryUrl: els.fUrl.value.trim() || "https://example.com/",
      mirrors,
      name: els.fName.value.trim() || "Site Name",
    };
    if (els.fSchedule.value.trim()) {
      entry.scheduleUrl = els.fSchedule.value.trim();
    }
    entry.categoryId = els.fCategory.value || "anime";
    entry.badges = badges.length > 0 ? badges : ["HD"];
    entry.priority = Number.parseInt(els.fPriority.value || "50", 10) || 50;
    entry.isFeatured = Boolean(els.fFeatured.checked);
    return entry;
  }

  function validateBuilderEntry(entry) {
    if (!els.fName.value.trim()) return "Please enter a display name.";
    if (!/^[a-z0-9_-]+$/.test(entry.id)) {
      return "ID must contain only lowercase letters, numbers, underscores, or hyphens.";
    }
    if (!safeUrl(entry.primaryUrl)) return "Primary URL must start with http:// or https://";
    for (const m of entry.mirrors) {
      if (!safeUrl(m)) return `Invalid mirror URL: ${m}`;
    }
    if (entry.scheduleUrl && !safeUrl(entry.scheduleUrl)) {
      return "Schedule URL must start with http:// or https://";
    }
    if (state.catalog?.apps?.some((a) => a.id === entry.id)) {
      return `ID "${entry.id}" already exists in catalog.json. Please choose a unique ID.`;
    }
    return null;
  }

  function updateBuilderPreview() {
    els.builderOutput.textContent = JSON.stringify(buildEntryObject(), null, 2);
  }

  function openBuilderModal() {
    els.builderError.hidden = true;
    updateBuilderPreview();
    els.builderModal.hidden = false;
    els.fName.focus();
  }

  function resetFilters() {
    state.categoryId = "all";
    state.query = "";
    state.featuredOnly = false;
    state.sort = "priority";
    state.visibleCount = getPageSize();
    els.searchInput.value = "";
    els.featuredOnlyBtn.setAttribute("aria-pressed", "false");
    els.sortSelect.value = "priority";
    els.categoryBar.querySelectorAll(".cat-chip").forEach((chip) => {
      const active = chip.dataset.categoryId === "all";
      chip.classList.toggle("active", active);
      chip.setAttribute("aria-selected", String(active));
    });
    renderApps();
  }

  function bindEvents() {
    els.searchInput.addEventListener("input", (e) => {
      state.query = e.target.value;
      state.visibleCount = getPageSize();
      renderApps();
    });

    els.featuredOnlyBtn.addEventListener("click", () => {
      state.featuredOnly = !state.featuredOnly;
      state.visibleCount = getPageSize();
      els.featuredOnlyBtn.setAttribute("aria-pressed", String(state.featuredOnly));
      renderApps();
    });

    els.sortSelect.addEventListener("change", (e) => {
      state.sort = e.target.value;
      state.visibleCount = getPageSize();
      renderApps();
    });

    els.loadMoreBtn.addEventListener("click", () => {
      state.visibleCount += getPageSize();
      renderApps();
    });

    els.showLessBtn.addEventListener("click", () => {
      state.visibleCount = getPageSize();
      renderApps();
      document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
    });

    const setCatalogOpen = (open) => {
      els.catalogContent.hidden = !open;
      els.toggleCatalogBtn.setAttribute("aria-expanded", String(open));
      els.toggleCatalogBtn.textContent = open ? "Hide catalog" : "Show catalog";
    };

    els.toggleCatalogBtn.addEventListener("click", () => {
      setCatalogOpen(els.catalogContent.hidden);
    });

    document.querySelectorAll('a[href="#catalog"]').forEach((link) => {
      link.addEventListener("click", () => {
        setCatalogOpen(true);
      });
    });

    els.resetFiltersBtn.addEventListener("click", resetFilters);
    els.emptyResetBtn.addEventListener("click", resetFilters);
    els.retryLoadBtn.addEventListener("click", loadCatalog);

    els.copyFeedBtn.addEventListener("click", () => copyText(RAW_FEED_URL, "Feed URL copied"));
    els.copyRawInlineBtn.addEventListener("click", () => copyText(RAW_FEED_URL, "Feed URL copied"));
    els.copyDeepLinkBtn.addEventListener("click", () => copyText(DEEP_LINK, "Deep link copied"));

    els.closeDetailModal.addEventListener("click", closeModals);
    els.closeBuilderModal.addEventListener("click", closeModals);
    els.openBuilderBtn.addEventListener("click", openBuilderModal);
    els.openBuilderHero.addEventListener("click", openBuilderModal);

    [els.detailModal, els.builderModal].forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModals();
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModals();
    });

    els.fName.addEventListener("input", () => {
      if (!els.fId.dataset.edited) {
        els.fId.value = slugify(els.fName.value);
      }
      updateBuilderPreview();
    });
    els.fId.addEventListener("input", () => {
      els.fId.dataset.edited = els.fId.value ? "1" : "";
      updateBuilderPreview();
    });
    [els.fUrl, els.fCategory, els.fMirrors, els.fSchedule, els.fBadges, els.fPriority, els.fFeatured].forEach(
      (input) => input.addEventListener("input", updateBuilderPreview)
    );

    els.copyBuilderJson.addEventListener("click", () => {
      copyText(els.builderOutput.textContent, "Entry JSON copied");
    });

    els.builderForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const entry = buildEntryObject();
      const err = validateBuilderEntry(entry);
      if (err) {
        els.builderError.textContent = err;
        els.builderError.hidden = false;
        return;
      }
      els.builderError.hidden = true;
      copyText(JSON.stringify(entry, null, 2), "Valid entry JSON copied to clipboard");
    });

    els.openPrefilledIssue.addEventListener("click", () => {
      const entry = buildEntryObject();
      const title = `Add site: ${entry.name}`;
      const body = `### Suggested catalog entry\n\n\`\`\`json\n${JSON.stringify(
        entry,
        null,
        2
      )}\n\`\`\`\n`;
      const url = `${REPO_URL}/issues/new?template=submit-site.yml&title=${encodeURIComponent(
        title
      )}&body=${encodeURIComponent(body)}`;
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  const yearEl = document.getElementById("currentYear");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  initTheme();
  initMobileNav();
  bindEvents();
  loadCatalog();
})();
