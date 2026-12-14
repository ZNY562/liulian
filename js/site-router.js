(() => {
  let audio = document.getElementById("bgm-audio");
  const pages = [
    "index.html",
    "personal-notice.html",
    "divination.html",
    "tree-hole.html",
    "companion.html"
  ];
  const titles = {
    "index.html": "榴莲 | 浅蓝朋友圈资料模板",
    "personal-notice.html": "个人须知 | 榴莲",
    "divination.html": "占卜 | 榴莲",
    "tree-hole.html": "树洞 | 榴莲",
    "companion.html": "普陪 | 榴莲"
  };
  const scripts = ["js/main.js", "js/snow.js"];
  const pageCache = window.sitePages || {};
  const hasHistoryApi = window.history && typeof window.history.pushState === "function";
  let initialFile = "index.html";
  let loadedScripts = new Set();
  let activeStylesheets = new Set();
  let firstRender = true;
  let playbackConsent = false;
  let autoplayPrompt = null;

  function currentFile() {
    const file = window.location.pathname.split("/").pop() || "index.html";
    return pages.includes(file) ? file : "index.html";
  }

  function addStylesheetIfMissing(href) {
    const normalizedHref = href.split("?")[0];
    if (activeStylesheets.has(normalizedHref)) {
      return;
    }

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.dataset.siteStylesheet = normalizedHref;
    document.head.appendChild(link);
    activeStylesheets.add(normalizedHref);
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (loadedScripts.has(src)) {
        resolve();
        return;
      }

      const script = document.createElement("script");
      script.src = src;
      script.onload = () => {
        loadedScripts.add(src);
        resolve();
      };
      script.onerror = reject;
      document.body.appendChild(script);
    });
  }

  function clearHost() {
    document.querySelectorAll("[data-site-host]").forEach((host) => host.remove());
  }

  function getHost() {
    let host = document.querySelector("[data-site-host]");
    if (!host) {
      host = document.createElement("div");
      host.dataset.siteHost = "active";
      document.body.insertBefore(host, document.getElementById("bgm-audio"));
    }
    return host;
  }

  function moveInitialContentIntoHost() {
    const host = getHost();
    const persistedAudio = audio;
    const initialContent = document.querySelector(".blue-page, .detail-shell, .oracle-page");
    if (initialContent) {
      host.innerHTML = "";
      host.appendChild(initialContent);
    }
    document.body.innerHTML = "";
    document.body.appendChild(host);
    document.body.appendChild(persistedAudio);
  }

  function setBodyClass(html) {
    const pageClass = html.body?.getAttribute("class") || "";
    document.body.className = `${pageClass} site-router-active`.trim();
  }

  function extractSection(host, sectionId) {
    return host.querySelector(`#${sectionId}`);
  }

  function renderIndex(host) {
    const bluePage = host.querySelector(".blue-page");
    if (!bluePage) {
      return false;
    }

    host.innerHTML = "";
    host.appendChild(bluePage);
    return true;
  }

  function renderDetail(host) {
    const content = host.querySelector(".detail-shell, .oracle-page");
    if (!content) {
      return false;
    }

    host.innerHTML = "";
    host.appendChild(content);
    return true;
  }

  async function renderPage(file) {
    let pageHtml = pageCache[file];

    if (!pageHtml) {
      try {
        const response = await fetch(file, { cache: "no-store" });
        if (!response.ok) {
          window.location.assign(file);
          return;
        }
        pageHtml = await response.text();
        pageCache[file] = pageHtml;
      } catch {
        window.location.assign(file);
        return;
      }
    }

    clearHost();
    getHost();

    const parsedDocument = new DOMParser().parseFromString(pageHtml, "text/html");
    const host = getHost();
    host.innerHTML = parsedDocument.body.innerHTML;

    const favicon = parsedDocument.querySelector('link[rel="icon"]');
    const existingFavicon = document.querySelector('link[rel="icon"]');
    if (favicon && existingFavicon && !existingFavicon.href.endsWith(favicon.getAttribute("href"))) {
      existingFavicon.href = favicon.getAttribute("href");
    }

    const neededStylesheets = [...parsedDocument.querySelectorAll('link[rel="stylesheet"]')]
      .map((link) => link.getAttribute("href").split("?")[0]);
    if (file === "index.html") {
      neededStylesheets.push("css/style.css");
    } else if (file === "divination.html") {
      neededStylesheets.push("css/divination.css", "css/page-pager.css");
    } else {
      neededStylesheets.push("css/detail-page.css", "css/page-pager.css");
    }
    neededStylesheets.forEach(addStylesheetIfMissing);

    let rendered;

    if (file === "index.html") {
      rendered = renderIndex(host);
    } else if (file === "divination.html") {
      const content = extractSection(host, "divination-content");
      if (!content) {
        rendered = false;
      } else {
        host.innerHTML = "";
        host.appendChild(content);
        rendered = true;
      }
    } else {
      rendered = renderDetail(host);
    }

    if (!rendered) {
      window.location.assign(file);
      return;
    }

    setBodyClass(parsedDocument);
    document.title = titles[file] || document.title;
    window.scrollTo(0, 0);

    try {
      await Promise.all(scripts.map(loadScript));
    } catch {
      window.location.assign(file);
      return;
    }

    window.initMainPage?.();
    window.initSnow?.();
  }

  async function init() {
    initialFile = currentFile();
    const hasPersistentAudio = Boolean(audio);
    const canUseRouter = hasHistoryApi && hasPersistentAudio;

    if (canUseRouter) {
      moveInitialContentIntoHost();
    }

    document.querySelectorAll('a[href$=".html"]').forEach((link) => {
      const href = link.getAttribute("href");
      const targetFile = href.split("/").pop();
      if (!pages.includes(targetFile) || !canUseRouter) {
        return;
      }

      if (!link.hasAttribute("target") && !link.hasAttribute("download")) {
        link.href = targetFile;
      }

      link.addEventListener("click", (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
          return;
        }

        event.preventDefault();
        navigate(targetFile);
      });
    });

    window.siteRouter = {
      navigate: canUseRouter
        ? (file) => navigate(file)
        : (file) => window.location.assign(file),
      audio,
      requestPlayback: () => {},
      hidePlaybackPrompt: hideAutoplayPrompt
    };

    if (!canUseRouter) {
      if (initialFile !== "index.html" && !window.sessionStorage.getItem("liulian-bgm-active")) {
        return;
      }

      document.querySelectorAll("script[src]").forEach((script) => {
        loadedScripts.add(script.getAttribute("src").split("/").pop());
      });
      document.querySelectorAll("link[rel='stylesheet']").forEach((link) => {
        const href = link.getAttribute("href").split("?")[0];
        activeStylesheets.add(href.startsWith("css/") ? href : `css/${href}`);
      });
      return;
    }

    document.querySelectorAll("script[src]").forEach((script) => {
      const normalizedSrc = script.getAttribute("src").split("/").pop();
      if (normalizedSrc && normalizedSrc !== "site-router.js") {
        loadedScripts.add(normalizedSrc);
      }
    });
    document.querySelectorAll('link[rel="stylesheet"]').forEach((link) => {
      const href = link.getAttribute("href").split("?").pop();
      if (href.endsWith(".css")) {
        activeStylesheets.add(href);
      }
    });

    if (initialFile !== "index.html") {
      history.replaceState({ sitePage: initialFile }, "", initialFile);
    }

    window.addEventListener("popstate", () => {
      renderPage(currentFile());
    });
    document.addEventListener("click", enablePlayback, { once: true });
    document.addEventListener("keydown", enablePlayback, { once: true });

    await renderPage(initialFile);
    firstRender = false;
    window.siteRouter.requestPlayback = requestPlayback;

    if (window.sessionStorage.getItem("liulian-bgm-active") === "true") {
      playbackConsent = true;
      requestPlayback();
    } else {
      tryAutoplay();
    }
  }

  async function tryAutoplay() {
    if (!audio || !audio.paused || playbackConsent) {
      return;
    }

    try {
      await audio.play();
      playbackConsent = true;
      window.sessionStorage.setItem("liulian-bgm-active", "true");
    } catch {
      showAutoplayPrompt();
    }
  }

  function requestPlayback() {
    if (!audio) {
      return Promise.resolve();
    }

    playbackConsent = true;
    window.sessionStorage.setItem("liulian-bgm-active", "true");
    hideAutoplayPrompt();

    return audio.play().catch(() => {
      showAutoplayPrompt();
    });
  }

  function enablePlayback() {
    if (playbackConsent || !audio) {
      return;
    }

    requestPlayback();
  }

  function showAutoplayPrompt() {
    if (autoplayPrompt || !audio || !audio.paused || playbackConsent) {
      return;
    }

    autoplayPrompt = document.createElement("button");
    autoplayPrompt.type = "button";
    autoplayPrompt.className = "bgm-start-prompt";
    autoplayPrompt.setAttribute("aria-label", "点击开启背景音乐");
    autoplayPrompt.innerHTML = '<span aria-hidden="true">♪</span><span>点击播放音乐</span>';
    autoplayPrompt.addEventListener("click", requestPlayback);
    document.body.appendChild(autoplayPrompt);
  }

  function hideAutoplayPrompt() {
    if (!autoplayPrompt) {
      return;
    }

    autoplayPrompt.remove();
    autoplayPrompt = null;
  }

  audio?.addEventListener("pause", () => {
    if (!firstRender) {
      window.sessionStorage.removeItem("liulian-bgm-active");
    }
  });

  audio?.addEventListener("play", () => {
    playbackConsent = true;
    window.sessionStorage.setItem("liulian-bgm-active", "true");
    hideAutoplayPrompt();
  });

  function navigate(file) {
    if (!pages.includes(file)) {
      return;
    }

    if (!window.history || typeof window.history.pushState !== "function") {
      window.location.assign(file);
      return;
    }

    history.pushState({ sitePage: file }, "", file);
    renderPage(file);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
