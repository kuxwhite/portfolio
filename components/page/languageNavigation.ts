// Run in the document head to opt each incoming snapshot into the right transition.
export const languageNavigation = String.raw`
(() => {
  const key = "portfolio-navigation";
  const html = document.documentElement;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width: 767px)");
  const nativeTransition = "PageSwapEvent" in window && "PageRevealEvent" in window &&
    CSS.supports("selector(:active-view-transition-type(case-open))");
  const route = (path) => {
    const normalized = path.replace(/\/+$/, "") || "/";
    const isCase = normalized === "/moud" || normalized === "/en/moud";
    const isHome = normalized === "/" || normalized === "/en";
    return isCase || isHome ? { isCase, lang: normalized.startsWith("/en") ? "en" : "ru" } : null;
  };
  const kind = (from, to) => {
    if (!from || !to || from.origin !== to.origin) return;
    const a = route(from.pathname);
    const b = route(to.pathname);
    if (!a || !b) return;
    if (a.isCase !== b.isCase) return b.isCase ? "case-open" : "case-close";
    if (a.lang !== b.lang) return "language";
  };
  const setNativeType = (transition, activation) => {
    if (!transition || !activation?.from?.url || !activation.entry?.url) return;
    const type = kind(new URL(activation.from.url), new URL(activation.entry.url));
    if (type && !reducedMotion.matches) transition.types.add(type);
  };
  if (nativeTransition) {
    window.addEventListener("pageswap", (event) => {
      if (html.dataset.caseTransition === "out" && event.viewTransition) {
        event.viewTransition.ready.catch(() => {});
        event.viewTransition.skipTransition();
        return;
      }
      setNativeType(event.viewTransition, event.activation);
    });
    window.addEventListener("pagereveal", (event) => setNativeType(event.viewTransition, window.navigation?.activation));
  }

  try {
    const pending = JSON.parse(sessionStorage.getItem(key) || "null");
    sessionStorage.removeItem(key);
    if (pending?.path === location.pathname && Date.now() - pending.at < 30000 && !reducedMotion.matches) {
      if (pending.type === "case-open") html.dataset.caseTransition = "in";
      if (pending.type === "language") html.dataset.languageTransition = "in";
    }
  } catch {}

  const findLink = (event) =>
    event.target instanceof Element ? event.target.closest("a[data-language-link], a[data-case-entry], a[data-case-back]") : null;
  const prefetched = new Set();
  const prefetch = (event) => {
    const link = findLink(event);
    if (!link || prefetched.has(link.href) || navigator.connection?.saveData) return;
    prefetched.add(link.href);
    const hint = document.createElement("link");
    hint.rel = "prefetch";
    hint.href = link.href;
    document.head.append(hint);
  };
  document.addEventListener("pointerover", prefetch, { passive: true });
  document.addEventListener("touchstart", prefetch, { passive: true });
  document.addEventListener("focusin", prefetch);

  let navigating = false;
  let cancelClose;
  document.addEventListener("click", (event) => {
    const link = findLink(event);
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.altKey || event.shiftKey || (link.target && link.target !== "_self")) return;
    const to = new URL(link.href);
    const type = kind(location, to);
    if (!type) return;

    // A case opened from this home can return through history and restore its scroll position.
    const nav = window.navigation;
    const previous = nav?.entries()[nav.currentEntry?.index - 1]?.url || document.referrer;
    const goBack = type === "case-close" && link.hasAttribute("data-case-back") &&
      history.length > 1 && previous === to.href;
    const closeHere = type === "case-close" && (mobile.matches || !nativeTransition);
    if (reducedMotion.matches || (nativeTransition && !closeHere)) {
      if (goBack) {
        event.preventDefault();
        history.back();
      }
      return;
    }

    event.preventDefault();
    if (navigating) return;
    navigating = true;
    const finish = () => {
      if (goBack) {
        history.back();
        return;
      }
      try {
        sessionStorage.setItem(key, JSON.stringify({ type, path: to.pathname, at: Date.now() }));
      } catch {}
      location.assign(to.href);
    };
    if (closeHere) {
      // On mobile, start moving the current view before asking history to restore the home.
      html.dataset.caseTransition = "out";
      const page = document.querySelector(".language-page");
      cancelClose = () => {
        window.clearTimeout(timer);
        page?.removeEventListener("animationend", onEnd);
        cancelClose = undefined;
      };
      const completeClose = () => {
        cancelClose?.();
        finish();
      };
      const onEnd = (event) => {
        if (event.target === page && event.animationName === "vt-case-out") completeClose();
      };
      const timer = window.setTimeout(completeClose, 320);
      page?.addEventListener("animationend", onEnd);
      return;
    }
    if (type === "language") html.dataset.languageTransition = "out";
    window.setTimeout(finish, type === "language" ? 280 : 0);
  });

  window.addEventListener("pagehide", () => cancelClose?.());
  // Fallback close transforms the page while staying at the reader's current viewport.
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    delete html.dataset.languageTransition;
    delete html.dataset.caseTransition;
    navigating = false;
  });
  document.addEventListener("animationend", (event) => {
    if (event.animationName === "vt-language-in") delete html.dataset.languageTransition;
    if (event.animationName === "vt-case-in" && html.dataset.caseTransition === "in") {
      delete html.dataset.caseTransition;
    }
  });
})();
`;
