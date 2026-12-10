(function () {
  "use strict";

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const prefersReducedMotion = () =>
    Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  // ---------------------------------------------------------------------------
  // A. Header Navigation & Dropdown (persists motionless across SPA transitions)
  // ---------------------------------------------------------------------------
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-nav");
  const dropdown = document.querySelector(".nav-dropdown");
  const trigger = document.querySelector(".dropdown-trigger");

  function closeMenus() {
    if (nav) nav.classList.remove("is-open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    if (dropdown) dropdown.classList.remove("is-open");
    if (trigger) trigger.setAttribute("aria-expanded", "false");
  }

  function normalizePathname(rawPath) {
    if (!rawPath) return "/";
    let pathname = rawPath;
    try {
      pathname = new URL(rawPath, window.location.href).pathname;
    } catch (_) {}
    try {
      pathname = decodeURIComponent(pathname);
    } catch (_) {}
    pathname = pathname.replace(/\/{2,}/g, "/");
    pathname = pathname.replace(/\/index\.html$/i, "/");
    if (!pathname.startsWith("/")) pathname = "/" + pathname;
    if (pathname.length > 1 && !pathname.endsWith("/")) pathname += "/";
    return pathname;
  }

  function normalizePathAndSearch(urlLike) {
    try {
      const u =
        urlLike instanceof URL ? urlLike : new URL(String(urlLike), window.location.href);
      return normalizePathname(u.pathname) + u.search;
    } catch (_) {
      return normalizePathname(window.location.pathname) + window.location.search;
    }
  }

  function updateActiveNav(pathname) {
    const targetPath = normalizePathname(pathname);
    const navItems = document.querySelectorAll(
      ".site-header .nav-link, .site-header .dropdown-link"
    );
    let dropdownHasActive = false;

    navItems.forEach((el) => {
      const href = el.getAttribute("href");
      if (!href) {
        el.classList.remove("is-active");
        el.removeAttribute("aria-current");
        return;
      }
      const itemPath = normalizePathname(href);
      const isMatch = itemPath === targetPath;
      el.classList.toggle("is-active", isMatch);
      if (isMatch) {
        el.setAttribute("aria-current", "page");
      } else {
        el.removeAttribute("aria-current");
      }
      if (
        isMatch &&
        (el.classList.contains("dropdown-link") ||
          Boolean(el.closest && el.closest(".dropdown-menu")))
      ) {
        dropdownHasActive = true;
      }
    });

    if (trigger) {
      trigger.classList.toggle("is-active", dropdownHasActive);
    }
  }

  if (toggle && nav) {
    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  if (dropdown && trigger) {
    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = dropdown.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", String(open));
    });
  }

  document.addEventListener("click", (e) => {
    if (!(e.target instanceof Element)) return;
    if (dropdown && trigger && !dropdown.contains(e.target)) {
      dropdown.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
    }
    if (
      nav &&
      toggle &&
      nav.classList.contains("is-open") &&
      !nav.contains(e.target) &&
      !toggle.contains(e.target)
    ) {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });

  // ---------------------------------------------------------------------------
  // B. Animated Fullscreen Lightbox (240ms ease fade + Prev/Next crossfade)
  // ---------------------------------------------------------------------------
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbCaption = document.getElementById("lightbox-caption");
  const lbCounter = document.getElementById("lightbox-counter");
  const lbClose = lightbox ? lightbox.querySelector(".lightbox-close") : null;
  const lbPrev = lightbox ? lightbox.querySelector(".lightbox-prev") : null;
  const lbNext = lightbox ? lightbox.querySelector(".lightbox-next") : null;

  let galleryNodes = [];
  let currentIndex = -1;
  let lbCloseTimer = null;
  let lbSwitchTimer = null;
  let lbRevealTimer = null;
  let lastFocusedBeforeLightbox = null;
  const preloadedImages = new Set();

  function isLightboxOpen() {
    return Boolean(lightbox && !lightbox.hidden && lightbox.classList.contains("is-visible"));
  }

  function getSlideData(index) {
    const el = galleryNodes[index];
    if (!el) return { src: "", caption: "" };
    return {
      src: el.getAttribute("data-lightbox-src") || el.getAttribute("src") || "",
      caption: el.getAttribute("data-lightbox-caption") || el.getAttribute("alt") || "",
    };
  }

  function preloadNeighborSlides(index) {
    const len = galleryNodes.length;
    if (len <= 1) return;
    const neighbors = [(index + 1) % len, (index - 1 + len) % len];
    neighbors.forEach((idx) => {
      const { src } = getSlideData(idx);
      if (src && !preloadedImages.has(src)) {
        preloadedImages.add(src);
        const img = new Image();
        img.decoding = "async";
        img.src = src;
      }
    });
  }

  function updateLightboxMeta(index) {
    const { caption } = getSlideData(index);
    if (lbCaption) {
      lbCaption.textContent = caption;
      lbCaption.style.display = caption ? "block" : "none";
    }
    if (lbCounter) {
      lbCounter.textContent =
        galleryNodes.length > 1 ? `${index + 1} / ${galleryNodes.length}` : "";
    }
    if (lbPrev) lbPrev.style.display = galleryNodes.length > 1 ? "flex" : "none";
    if (lbNext) lbNext.style.display = galleryNodes.length > 1 ? "flex" : "none";
  }

  function applyLightboxImage(index) {
    if (!lbImg) return;
    const { src, caption } = getSlideData(index);
    lbImg.src = src;
    lbImg.alt = caption;
  }

  function openLightbox(idx) {
    if (!lightbox || !lbImg || !galleryNodes.length) return;
    const len = galleryNodes.length;
    const targetIdx = ((idx % len) + len) % len;

    if (isLightboxOpen()) {
      if (len <= 1 || targetIdx === currentIndex) return;
      currentIndex = targetIdx;
      clearTimeout(lbSwitchTimer);
      clearTimeout(lbRevealTimer);

      // Update counter & caption immediately while crossfading the image
      updateLightboxMeta(currentIndex);
      preloadNeighborSlides(currentIndex);

      if (prefersReducedMotion()) {
        lbImg.classList.remove("is-switching");
        applyLightboxImage(currentIndex);
        return;
      }

      lbImg.classList.add("is-switching");
      const activeIdx = currentIndex;
      lbSwitchTimer = setTimeout(() => {
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          lbImg.onload = null;
          lbImg.onerror = null;
          clearTimeout(lbRevealTimer);
          lbImg.classList.remove("is-switching");
        };

        lbImg.onload = () => {
          clearTimeout(lbRevealTimer);
          lbRevealTimer = setTimeout(finish, 30);
        };
        lbImg.onerror = finish;

        applyLightboxImage(activeIdx);

        if (lbImg.complete) {
          clearTimeout(lbRevealTimer);
          lbRevealTimer = setTimeout(finish, 30);
        } else {
          lbRevealTimer = setTimeout(finish, 260);
        }
      }, 110);
      return;
    }

    clearTimeout(lbCloseTimer);
    clearTimeout(lbSwitchTimer);
    clearTimeout(lbRevealTimer);

    if (document.activeElement instanceof HTMLElement) {
      lastFocusedBeforeLightbox = document.activeElement;
    }

    currentIndex = targetIdx;
    lbImg.onload = null;
    lbImg.onerror = null;
    lbImg.classList.remove("is-switching");

    updateLightboxMeta(currentIndex);
    applyLightboxImage(currentIndex);
    preloadNeighborSlides(currentIndex);

    lightbox.hidden = false;
    void lightbox.offsetWidth;
    lightbox.classList.add("is-visible");
    document.body.style.overflow = "hidden";

    if (lbClose) {
      try {
        lbClose.focus({ preventScroll: true });
      } catch (_) {}
    }
  }

  function closeLightbox(immediate) {
    if (!lightbox || lightbox.hidden) return;
    clearTimeout(lbCloseTimer);
    clearTimeout(lbSwitchTimer);
    clearTimeout(lbRevealTimer);

    if (lbImg) {
      lbImg.onload = null;
      lbImg.onerror = null;
      lbImg.classList.remove("is-switching");
    }

    lightbox.classList.remove("is-visible");
    document.body.style.overflow = "";

    const restoreFocus = immediate !== true && lastFocusedBeforeLightbox;
    const focusTarget = lastFocusedBeforeLightbox;
    lastFocusedBeforeLightbox = null;

    const finalizeHide = () => {
      lightbox.hidden = true;
      if (lbImg) lbImg.removeAttribute("src");
    };

    if (immediate === true || prefersReducedMotion()) {
      finalizeHide();
    } else {
      lbCloseTimer = setTimeout(finalizeHide, 240);
    }

    if (restoreFocus && focusTarget && focusTarget.isConnected) {
      try {
        focusTarget.focus({ preventScroll: true });
      } catch (_) {}
    }
  }

  if (lbClose) lbClose.addEventListener("click", () => closeLightbox());
  if (lbPrev) lbPrev.addEventListener("click", () => openLightbox(currentIndex - 1));
  if (lbNext) lbNext.addEventListener("click", () => openLightbox(currentIndex + 1));
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (isLightboxOpen()) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        openLightbox(currentIndex - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        openLightbox(currentIndex + 1);
      }
      return;
    }

    if (e.key === "Escape") {
      closeMenus();
    }
  });

  async function writeClipboardText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {}
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      ta.style.pointerEvents = "none";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  function initPageInteractions(scopeRoot) {
    const root = scopeRoot || document.getElementById("main-content") || document;

    root.querySelectorAll("[data-copy-link]").forEach((btn) => {
      if (btn.dataset.copyBound === "true") return;
      btn.dataset.copyBound = "true";

      let copyResetTimer = null;
      const origAria = btn.getAttribute("aria-label");
      const origTitle = btn.getAttribute("title");
      const origTooltip = btn.getAttribute("data-tooltip");
      const labelSpan = btn.querySelector("[data-copy-label], .copy-label");
      const hasElementChildren = btn.children.length > 0;
      const origText = labelSpan
        ? labelSpan.textContent
        : !hasElementChildren
          ? btn.textContent
          : null;

      btn.addEventListener("click", async () => {
        const copied = await writeClipboardText(window.location.href);
        if (!copied) return;

        clearTimeout(copyResetTimer);
        btn.classList.add("is-copied");
        btn.dataset.copied = "true";
        if (origAria !== null) btn.setAttribute("aria-label", "Link copied!");
        if (origTitle !== null) btn.setAttribute("title", "Copied!");
        if (origTooltip !== null) btn.setAttribute("data-tooltip", "Link copied!");
        if (labelSpan && origText !== null) {
          labelSpan.textContent = "Copied!";
        } else if (!hasElementChildren && origText !== null) {
          btn.textContent = "Copied!";
        }

        copyResetTimer = setTimeout(() => {
          btn.classList.remove("is-copied");
          delete btn.dataset.copied;
          if (origAria !== null) btn.setAttribute("aria-label", origAria);
          if (origTitle !== null) btn.setAttribute("title", origTitle);
          if (origTooltip !== null) btn.setAttribute("data-tooltip", origTooltip);
          if (labelSpan && origText !== null) {
            labelSpan.textContent = origText;
          } else if (!hasElementChildren && origText !== null) {
            btn.textContent = origText;
          }
        }, 1800);
      });
    });

    galleryNodes = Array.from(document.querySelectorAll("#main-content [data-lightbox-src]"));
    currentIndex = -1;

    galleryNodes.forEach((el) => {
      el.style.cursor = "zoom-in";
      if (el.dataset.lightboxBound === "true") return;
      el.dataset.lightboxBound = "true";
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const idx = galleryNodes.indexOf(el);
        if (idx !== -1) openLightbox(idx);
      });
    });
  }

  window.initPageInteractions = initPageInteractions;

  // ---------------------------------------------------------------------------
  // C. Hover/Focus Link Prefetch Cache + Origin Wix OutIn SPA Router (350ms + 350ms)
  // ---------------------------------------------------------------------------
  const NON_HTML_EXT_RE =
    /\.(?:pdf|zip|gz|tar|rar|7z|doc|docx|ppt|pptx|xls|xlsx|csv|png|jpe?g|webp|gif|svg|ico|bmp|avif|mp4|webm|mov|mp3|wav|xml|json|rss|atom|txt|css|js|mjs|map|woff2?|ttf|otf)$/i;

  const prefetchCache = new Map();
  const inFlightFetches = new Map();
  const MAX_PREFETCH_ENTRIES = 48;
  const PREFETCH_TTL_MS = 5 * 60 * 1000;

  let isNavigating = false;
  let pendingTargetHref = "";
  let activeAbortController = null;
  let navSequence = 0;
  let inCleanupTimer = null;
  let renderedPathAndSearch = normalizePathAndSearch(window.location.href);

  function stripHash(rawUrl) {
    const u = new URL(rawUrl, window.location.href);
    u.hash = "";
    return u.href;
  }

  function getCachedHtmlEntry(cacheKey) {
    const entry = prefetchCache.get(cacheKey);
    if (!entry) return null;
    if (Date.now() - entry.timestamp > PREFETCH_TTL_MS) {
      prefetchCache.delete(cacheKey);
      return null;
    }
    // Refresh LRU recency
    prefetchCache.delete(cacheKey);
    prefetchCache.set(cacheKey, entry);
    return entry;
  }

  function setCachedHtmlEntry(cacheKey, entry) {
    if (prefetchCache.has(cacheKey)) {
      prefetchCache.delete(cacheKey);
    }
    prefetchCache.set(cacheKey, entry);
    while (prefetchCache.size > MAX_PREFETCH_ENTRIES) {
      const oldestKey = prefetchCache.keys().next().value;
      if (oldestKey === undefined) break;
      prefetchCache.delete(oldestKey);
    }
  }

  function awaitWithSignal(promise, signal) {
    if (!signal) return promise;
    if (signal.aborted) {
      return Promise.reject(new DOMException("Aborted", "AbortError"));
    }
    return new Promise((resolve, reject) => {
      const onAbort = () => {
        reject(new DOMException("Aborted", "AbortError"));
      };
      signal.addEventListener("abort", onAbort, { once: true });
      promise.then(
        (val) => {
          signal.removeEventListener("abort", onAbort);
          resolve(val);
        },
        (err) => {
          signal.removeEventListener("abort", onAbort);
          reject(err);
        }
      );
    });
  }

  function extractMetaRefreshUrl(doc, baseUrl) {
    let refreshMeta = null;
    try {
      refreshMeta = doc.querySelector('meta[http-equiv="refresh" i]');
    } catch (_) {}
    if (!refreshMeta) {
      const metas = doc.querySelectorAll("meta[http-equiv]");
      for (let i = 0; i < metas.length; i++) {
        if ((metas[i].getAttribute("http-equiv") || "").toLowerCase() === "refresh") {
          refreshMeta = metas[i];
          break;
        }
      }
    }
    if (!refreshMeta) return null;

    const content = refreshMeta.getAttribute("content") || "";
    const match = content.match(/url\s*=\s*(?:'([^']+)'|"([^"]+)"|([^;\s]+))/i);
    const rawTarget = match ? (match[1] || match[2] || match[3] || "").trim() : "";
    if (!rawTarget) return null;

    try {
      const redirected = new URL(rawTarget, baseUrl);
      if (redirected.origin === window.location.origin) {
        return redirected;
      }
      // Handle Hugo static alias stub when previewed on a different local/staging host
      const robotsMeta = doc.querySelector('meta[name="robots"]');
      const robotsContent = (robotsMeta ? robotsMeta.getAttribute("content") || "" : "").toLowerCase();
      if (robotsContent.includes("noindex")) {
        return new URL(
          redirected.pathname + redirected.search + redirected.hash,
          window.location.origin
        );
      }
    } catch (_) {}
    return null;
  }

  async function fetchRawHtmlWithRedirects(baseRequestHref, hop = 0) {
    const cached = getCachedHtmlEntry(baseRequestHref);
    if (cached) return cached;

    if (hop === 0 && inFlightFetches.has(baseRequestHref)) {
      return inFlightFetches.get(baseRequestHref);
    }

    const runner = (async () => {
      const res = await fetch(baseRequestHref, {
        headers: { "X-Requested-With": "OutInRouter" },
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const contentType = (res.headers.get("content-type") || "").toLowerCase();
      if (
        contentType &&
        !contentType.includes("text/html") &&
        !contentType.includes("application/xhtml+xml")
      ) {
        throw new Error("Non-HTML response");
      }

      const htmlText = await res.text();
      const probeDoc = new DOMParser().parseFromString(htmlText, "text/html");
      const probeMain = probeDoc.getElementById("main-content");

      // Follow Hugo static alias <meta http-equiv="refresh" content="0; url=..."> seamlessly
      if (!probeMain && hop < 4) {
        const redirected = extractMetaRefreshUrl(probeDoc, res.url || baseRequestHref);
        if (redirected) {
          const nextBaseHref = stripHash(redirected.href);
          const aliasedEntry = await fetchRawHtmlWithRedirects(nextBaseHref, hop + 1);
          const entryForAlias = {
            htmlText: aliasedEntry.htmlText,
            finalBaseHref: aliasedEntry.finalBaseHref,
            redirectHash: redirected.hash || aliasedEntry.redirectHash || "",
            timestamp: Date.now(),
          };
          setCachedHtmlEntry(baseRequestHref, entryForAlias);
          return entryForAlias;
        }
      }

      if (!probeMain) {
        throw new Error("Missing #main-content");
      }

      const finalBaseHref = stripHash(res.url || baseRequestHref);
      const entry = {
        htmlText,
        finalBaseHref,
        redirectHash: "",
        timestamp: Date.now(),
      };
      setCachedHtmlEntry(baseRequestHref, entry);
      if (finalBaseHref !== baseRequestHref) {
        setCachedHtmlEntry(finalBaseHref, entry);
      }
      return entry;
    })();

    if (hop === 0) {
      inFlightFetches.set(baseRequestHref, runner);
      runner.finally(() => {
        if (inFlightFetches.get(baseRequestHref) === runner) {
          inFlightFetches.delete(baseRequestHref);
        }
      });
    }

    return runner;
  }

  async function fetchDocumentWithRedirects(requestUrl, signal) {
    const requestedObj = new URL(requestUrl, window.location.href);
    const baseKey = stripHash(requestedObj.href);
    const entry = await awaitWithSignal(fetchRawHtmlWithRedirects(baseKey, 0), signal);

    // Always parse a fresh Document so script/DOM mutations never taint cached HTML
    const doc = new DOMParser().parseFromString(entry.htmlText, "text/html");
    const newMain = doc.getElementById("main-content");
    if (!newMain) {
      throw new Error("Missing #main-content");
    }

    const resolvedObj = new URL(entry.finalBaseHref, window.location.origin);
    if (requestedObj.hash) {
      resolvedObj.hash = requestedObj.hash;
    } else if (entry.redirectHash) {
      resolvedObj.hash = entry.redirectHash;
    }

    return {
      doc,
      newMain,
      finalUrl: resolvedObj.href,
      finalUrlObj: resolvedObj,
    };
  }

  function resolveNavigableAnchorUrl(anchor) {
    if (!anchor) return null;
    const rawHref = anchor.getAttribute("href");
    if (!rawHref) return null;

    const trimmed = rawHref.trim();
    if (
      !trimmed ||
      trimmed.startsWith("mailto:") ||
      trimmed.startsWith("tel:") ||
      trimmed.startsWith("javascript:")
    ) {
      return null;
    }

    const targetAttr = (anchor.getAttribute("target") || "").toLowerCase();
    if (targetAttr === "_blank" || (targetAttr && targetAttr !== "_self")) return null;
    if (anchor.hasAttribute("download")) return null;
    if (anchor.hasAttribute("data-lightbox-src")) return null;
    if (anchor.hasAttribute("data-no-spa")) return null;

    let url;
    try {
      url = new URL(anchor.href, window.location.href);
    } catch (_) {
      return null;
    }

    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (url.origin !== window.location.origin) return null;
    if (NON_HTML_EXT_RE.test(url.pathname)) return null;

    return url;
  }

  function prefetchUrl(rawHref) {
    if (navigator.connection && navigator.connection.saveData) return;
    let baseKey;
    try {
      const u = new URL(rawHref, window.location.href);
      if (u.origin !== window.location.origin) return;
      if (NON_HTML_EXT_RE.test(u.pathname)) return;
      u.hash = "";
      baseKey = u.href;
    } catch (_) {
      return;
    }
    if (getCachedHtmlEntry(baseKey) || inFlightFetches.has(baseKey)) return;
    fetchRawHtmlWithRedirects(baseKey, 0).catch(() => {});
  }

  function onPrefetchIntent(e) {
    if (!(e.target instanceof Element)) return;
    const anchor = e.target.closest("a");
    if (!anchor) return;
    const url = resolveNavigableAnchorUrl(anchor);
    if (!url) return;
    if (
      !isNavigating &&
      normalizePathname(url.pathname) === normalizePathname(window.location.pathname) &&
      url.search === window.location.search
    ) {
      return;
    }
    prefetchUrl(url.href);
  }

  document.addEventListener("mouseenter", onPrefetchIntent, { capture: true, passive: true });
  document.addEventListener("focusin", onPrefetchIntent, { passive: true });
  document.addEventListener("touchstart", onPrefetchIntent, { passive: true });

  function reexecuteScripts(container) {
    const scripts = Array.from(container.querySelectorAll("script"));
    scripts.forEach((oldScript) => {
      if (oldScript.hasAttribute("data-no-instant")) return;
      const srcAttr = oldScript.getAttribute("src") || "";
      if (srcAttr.includes("livereload")) return;

      const scriptType = (oldScript.getAttribute("type") || "").trim().toLowerCase();
      if (
        scriptType &&
        scriptType !== "text/javascript" &&
        scriptType !== "application/javascript" &&
        scriptType !== "module"
      ) {
        return;
      }

      const newScript = document.createElement("script");
      Array.from(oldScript.attributes).forEach((attr) => {
        newScript.setAttribute(attr.name, attr.value);
      });
      if (srcAttr) {
        newScript.async = false;
      } else {
        newScript.textContent = oldScript.textContent;
      }
      if (oldScript.parentNode) {
        oldScript.parentNode.replaceChild(newScript, oldScript);
      }
    });
  }

  function findHashTarget(hash) {
    if (!hash || hash === "#") return null;
    let target = null;
    try {
      const id = decodeURIComponent(hash.slice(1));
      if (id) target = document.getElementById(id);
    } catch (_) {}
    if (!target) {
      try {
        target = document.querySelector(hash);
      } catch (_) {}
    }
    return target;
  }

  function scrollToTargetOrTop(urlObj, smooth = false) {
    const behavior = smooth && !prefersReducedMotion() ? "smooth" : "instant";
    if (urlObj.hash) {
      const hashTarget = findHashTarget(urlObj.hash);
      if (hashTarget) {
        try {
          hashTarget.scrollIntoView({ behavior });
        } catch (_) {
          hashTarget.scrollIntoView();
        }
        return;
      }
    }
    try {
      window.scrollTo({ top: 0, left: 0, behavior });
    } catch (_) {
      window.scrollTo(0, 0);
    }
    if (behavior === "instant") {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }

  function syncHeadMetadata(doc) {
    document.title = doc.title;
    const incomingDesc = doc.querySelector('meta[name="description"]');
    const currentDesc = document.querySelector('meta[name="description"]');
    if (incomingDesc && currentDesc) {
      currentDesc.setAttribute("content", incomingDesc.getAttribute("content") || "");
    }
  }

  async function navigateWithOutIn(targetUrl, options = { pushState: true }) {
    const pushState = options.pushState !== false;
    const mainEl = document.getElementById("main-content");
    if (!mainEl) {
      window.location.href = targetUrl;
      return;
    }

    let targetObj;
    try {
      targetObj = new URL(targetUrl, window.location.href);
    } catch (_) {
      window.location.href = targetUrl;
      return;
    }
    const resolvedTargetHref = targetObj.href;

    // Guard against unnecessary OutIn blink when navigating to the current page
    if (
      !isNavigating &&
      pushState &&
      normalizePathname(targetObj.pathname) === normalizePathname(window.location.pathname) &&
      targetObj.search === window.location.search &&
      !targetObj.hash
    ) {
      closeMenus();
      if (window.location.hash) {
        history.pushState({ outIn: true }, "", targetObj.pathname + targetObj.search);
      }
      if (window.scrollY > 0) {
        scrollToTargetOrTop(targetObj, true);
      }
      return;
    }

    if (isNavigating && pushState && pendingTargetHref === resolvedTargetHref) {
      return;
    }

    if (activeAbortController) {
      activeAbortController.abort();
    }

    const token = ++navSequence;
    const controller = new AbortController();
    activeAbortController = controller;
    isNavigating = true;
    pendingTargetHref = resolvedTargetHref;

    clearTimeout(inCleanupTimer);
    closeMenus();
    if (lightbox && !lightbox.hidden) {
      closeLightbox();
    }

    const reduced = prefersReducedMotion();
    const outDuration = reduced ? 0 : 350;
    const inCleanupDuration = reduced ? 0 : 380;

    // Phase 1 — Out (350ms cubic-bezier(0.22,1,0.36,1)) concurrent with fetch/cache lookup
    if (!reduced && mainEl.classList.contains("is-transitioning-in")) {
      const midOpacity = window.getComputedStyle(mainEl).opacity;
      mainEl.classList.remove("is-transitioning-in");
      mainEl.style.opacity = midOpacity;
      void mainEl.offsetWidth;
      mainEl.classList.add("is-transitioning-out");
      mainEl.style.opacity = "";
    } else {
      mainEl.classList.remove("is-transitioning-in");
      mainEl.style.opacity = "";
      mainEl.classList.add("is-transitioning-out");
    }

    const fetchPromise = fetchDocumentWithRedirects(resolvedTargetHref, controller.signal);

    let payload;
    try {
      const [result] = await Promise.all([fetchPromise, sleep(outDuration)]);
      payload = result;
    } catch (err) {
      if (token !== navSequence || (err && err.name === "AbortError")) {
        return;
      }
      mainEl.style.opacity = "";
      isNavigating = false;
      pendingTargetHref = "";
      window.location.href = resolvedTargetHref;
      return;
    }

    if (token !== navSequence) {
      return;
    }

    const { doc, newMain, finalUrl, finalUrlObj } = payload;

    // Midpoint Swap (while #main-content is at opacity: 0 and header/footer remain motionless)
    syncHeadMetadata(doc);
    document.body.className = doc.body.className;
    const pagePath = doc.body.getAttribute("data-page-path") || finalUrlObj.pathname;
    document.body.setAttribute("data-page-path", pagePath);

    mainEl.innerHTML = newMain.innerHTML;

    if (pushState) {
      if (finalUrl !== window.location.href) {
        history.pushState({ outIn: true }, "", finalUrl);
      } else {
        history.replaceState({ outIn: true }, "", finalUrl);
      }
    } else if (finalUrl !== window.location.href) {
      history.replaceState({ outIn: true }, "", finalUrl);
    }

    renderedPathAndSearch = normalizePathAndSearch(finalUrlObj);

    scrollToTargetOrTop(finalUrlObj, false);
    updateActiveNav(finalUrlObj.pathname);
    reexecuteScripts(mainEl);
    initPageInteractions(mainEl);

    isNavigating = false;
    pendingTargetHref = "";
    if (activeAbortController === controller) {
      activeAbortController = null;
    }

    // Phase 2 — In (350ms cubic-bezier(0.64,0,0.78,0))
    mainEl.style.opacity = "";
    mainEl.classList.remove("is-transitioning-out");
    void mainEl.offsetWidth;
    mainEl.classList.add("is-transitioning-in");

    inCleanupTimer = setTimeout(() => {
      if (token === navSequence) {
        mainEl.classList.remove("is-transitioning-in");
      }
    }, inCleanupDuration);
  }

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented) return;
    if (e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!(e.target instanceof Element)) return;

    const anchor = e.target.closest("a");
    const url = resolveNavigableAnchorUrl(anchor);
    if (!url) return;

    const isSamePage =
      !isNavigating &&
      normalizePathname(url.pathname) === normalizePathname(window.location.pathname) &&
      url.search === window.location.search;

    if (isSamePage) {
      closeMenus();
      if (url.hash) {
        if (url.hash === window.location.hash) {
          e.preventDefault();
          scrollToTargetOrTop(url, true);
        }
        return;
      }
      // Same normalized pathname & search with no hash: scroll to top cleanly without blinking <main>
      e.preventDefault();
      if (window.location.hash) {
        history.pushState({ outIn: true }, "", url.pathname + url.search);
      }
      if (window.scrollY > 0) {
        scrollToTargetOrTop(url, true);
      }
      return;
    }

    e.preventDefault();
    navigateWithOutIn(url.href, { pushState: true });
  });

  window.addEventListener("popstate", () => {
    const currentPathAndSearch = normalizePathAndSearch(window.location.href);
    if (!isNavigating && currentPathAndSearch === renderedPathAndSearch) {
      scrollToTargetOrTop(new URL(window.location.href), true);
      return;
    }
    navigateWithOutIn(window.location.href, { pushState: false });
  });

  // Initial boot
  if (!history.state) {
    history.replaceState({ outIn: true }, "", window.location.href);
  }
  updateActiveNav(window.location.pathname);
  initPageInteractions(document.getElementById("main-content"));

  // Idle warm-cache for current page (instant Back navigation) and primary hero CTA
  const scheduleIdle =
    window.requestIdleCallback || ((cb) => setTimeout(cb, 200));
  scheduleIdle(() => {
    prefetchUrl(window.location.href);
    const heroCta = document.querySelector(".hero-right-panel a[href]");
    if (heroCta) {
      const ctaUrl = resolveNavigableAnchorUrl(heroCta);
      if (ctaUrl) prefetchUrl(ctaUrl.href);
    }
  });
})();
