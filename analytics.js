/*!
 * analytics.js — single source of truth for site analytics.
 *
 * Loads Google Analytics 4 and Microsoft Clarity, and records portfolio
 * interactions (project clicks, case-study reading, CV downloads, contact
 * clicks, outbound links). Every page includes this file exactly once:
 *
 *   <script async src="./analytics.js"></script>      (site root)
 *   <script async src="../analytics.js"></script>     (sub-folders)
 *
 * Privacy: no visitor-identifying data is ever sent. Event parameters only
 * describe *what* was clicked (project slug, link type, page section), never
 * who clicked it. Mail links are reported as "email", never as an address.
 * Google Signals and ad personalisation are disabled.
 *
 * Static-hosting safe: no server code, no cookies set by this file itself,
 * nothing that GitHub Pages needs to run.
 */
(function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------------------------
  var CONFIG = {
    // Google Analytics 4 — Admin → Data streams → Web → Measurement ID
    GA_MEASUREMENT_ID: "G-YMM3BZM7MM",

    // Microsoft Clarity — clarity.microsoft.com → Settings → Overview → Project ID
    // TODO(owner): paste your Clarity Project ID here (looks like "abc1def2gh").
    // Leave empty and Clarity simply won't load; GA4 is unaffected.
    CLARITY_PROJECT_ID: "",

    // Only these hostnames send real data. Anything else (localhost, preview
    // servers, forks) runs in "debug" mode: events are logged to the console
    // and kept in window.__analyticsLog, but nothing leaves the browser.
    PRODUCTION_HOSTS: ["yuvagharat.in", "www.yuvagharat.in"],

    // Your own outbound destinations, used to label links.
    CV_URL_MATCH: /drive\.google\.com\/file\/d\/1Wd35Rtsyd1X0lRtxLIFFMlhkEBIhsBKR/i,
    SITE_HOSTS: ["yuvagharat.in", "www.yuvagharat.in"]
  };

  // Case studies hosted on this site, keyed by their folder.
  var CASE_STUDIES = {
    "smart-seva": "Smart Seva: Grievance Management",
    "config-manager": "Config Manager: Microsoft Internship",
    "dive": "Dive: UX Study on AI in Education",
    "milan": "Milan: Family Calendar Gadget",
    "uts": "UTS App: Ergonomic Redesign",
    "sarathi": "Sarathi: Sanskrit Practice Tool",
    "bonk": "BO!NK: Multiplayer VR Game"
  };

  // Guard against the file being included twice on one page.
  if (window.__yuvaAnalyticsLoaded) return;
  window.__yuvaAnalyticsLoaded = true;

  var host = location.hostname.replace(/\.$/, "");
  var isProduction = CONFIG.PRODUCTION_HOSTS.indexOf(host) !== -1;
  // Append ?analytics_debug=1 on the live site to watch events in GA DebugView.
  var forceDebug = /[?&]analytics_debug=1\b/.test(location.search);
  var debug = !isProduction || forceDebug;

  window.__analyticsLog = window.__analyticsLog || [];

  function log(kind, name, params) {
    var entry = { kind: kind, name: name, params: params || {}, t: Date.now() };
    window.__analyticsLog.push(entry);
    if (debug && window.console && console.info) {
      console.info("[analytics]", kind, name, params || "");
    }
  }

  // ---------------------------------------------------------------------------
  // Google Analytics 4
  // ---------------------------------------------------------------------------
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  // Analytics only; no advertising storage or personalisation.
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted"
  });
  gtag("js", new Date());
  // page_type ("home" / "case_study") rides along on every hit, page views included.
  gtag("set", { page_type: pageType() });
  var gaConfig = {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  };
  if (forceDebug) gaConfig.debug_mode = true; // shows hits in GA → Admin → DebugView
  gtag("config", CONFIG.GA_MEASUREMENT_ID, gaConfig);

  if (isProduction) {
    loadScript("https://www.googletagmanager.com/gtag/js?id=" + CONFIG.GA_MEASUREMENT_ID);
  }

  // ---------------------------------------------------------------------------
  // Microsoft Clarity
  // ---------------------------------------------------------------------------
  var clarityOn = isProduction && !!CONFIG.CLARITY_PROJECT_ID;
  if (clarityOn) {
    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    loadScript("https://www.clarity.ms/tag/" + encodeURIComponent(CONFIG.CLARITY_PROJECT_ID));
  }

  function clarity() {
    if (!clarityOn || typeof window.clarity !== "function") return;
    try { window.clarity.apply(null, arguments); } catch (e) { /* never break the page */ }
  }

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------
  function loadScript(src) {
    var s = document.createElement("script");
    s.async = true;
    s.src = src;
    var first = document.getElementsByTagName("script")[0];
    if (first && first.parentNode) first.parentNode.insertBefore(s, first);
    else document.head.appendChild(s);
  }

  // "/smart-seva/", "/smart-seva/index.html" → "smart-seva"; "/" → "home"
  function slugFromPath(pathname) {
    var parts = (pathname || "/").split("/").filter(function (p) {
      return p && p !== "index.html";
    });
    return parts.length ? parts[parts.length - 1].replace(/\.html?$/, "") : "home";
  }

  function pageType() {
    var slug = slugFromPath(location.pathname);
    if (slug === "home") return "home";
    if (CASE_STUDIES[slug]) return "case_study";
    return "other";
  }

  function cleanPath(pathname) {
    return (pathname || "/").replace(/index\.html$/, "");
  }

  // Name of the page area a link sits in: nav, footer, or the nearest section
  // id (home, work, about, connect, research, ...). Never contains user data.
  function linkLocation(el) {
    var node = el;
    while (node && node !== document.body) {
      var tag = node.tagName ? node.tagName.toLowerCase() : "";
      if (tag === "nav") return "nav";
      if (tag === "footer") return "footer";
      var named = node.getAttribute && node.getAttribute("data-analytics-section");
      if (named) return named;
      if (node.id && !/^(svg|main$|overlay$|__)/.test(node.id)) return node.id;
      node = node.parentElement;
    }
    // Framer's top bar has no <nav>; anything above the first section is header.
    var rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
    if (rect && rect.top + window.scrollY < 160) return "header";
    // Fall back to a named Framer layer ("Work ex" → "work_ex"), skipping
    // auto-generated names like "Frame 462" or "Variant 1".
    node = el.parentElement;
    while (node && node !== document.body) {
      var name = node.getAttribute && node.getAttribute("data-framer-name");
      if (name && !/^(frame|variant|group|stack|container|desktop|tablet|phone|mobile)\b|^\d|@/i.test(name)) {
        return name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40);
      }
      node = node.parentElement;
    }
    return "page";
  }

  function projectNameFromUrl(url) {
    // Behance: /gallery/<id>/<Readable-Name>
    var m = url.pathname.match(/\/gallery\/\d+\/([^/]+)/);
    if (m) return decodeURIComponent(m[1]).replace(/-/g, " ");
    var slug = slugFromPath(url.pathname);
    return CASE_STUDIES[slug] || slug;
  }

  function projectSlugFromUrl(url) {
    var m = url.pathname.match(/\/gallery\/\d+\/([^/]+)/);
    if (m) return m[1].toLowerCase();
    return slugFromPath(url.pathname);
  }

  function linkType(url) {
    var h = url.hostname.replace(/^www\./, "");
    if (url.protocol === "mailto:") return "email";
    // A bare address that a builder turned into "https://name@domain".
    if (url.username && !url.password && url.pathname === "/") return "email";
    if (url.protocol === "tel:") return "phone";
    if (CONFIG.CV_URL_MATCH.test(url.href)) return "cv";
    if (/(^|\.)linkedin\.com$/.test(h)) return "linkedin";
    if (/(^|\.)behance\.net$/.test(h)) return /\/gallery\//.test(url.pathname) ? "behance_project" : "behance_profile";
    if (/(^|\.)framer\.com$/.test(h)) return "framer";
    return "other";
  }

  var baseParams = function () {
    return { page_path: cleanPath(location.pathname), page_type: pageType() };
  };

  function track(name, params) {
    var p = baseParams();
    for (var k in params) {
      if (Object.prototype.hasOwnProperty.call(params, k) && params[k] !== undefined) p[k] = params[k];
    }
    gtag("event", name, p);
    clarity("event", name);
    log("event", name, p);
  }

  // ---------------------------------------------------------------------------
  // Case-study page: view, reading depth, sections reached
  // ---------------------------------------------------------------------------
  var currentSlug = slugFromPath(location.pathname);
  var isCaseStudy = !!CASE_STUDIES[currentSlug];

  function onReady(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  // Scroll depth milestones (25/50/75/100) on every page. GA's built-in
  // scroll event only fires at 90%, which hides where people drop off.
  var milestones = [25, 50, 75, 100];
  var reached = {};
  var scrollTicking = false;
  function checkScroll() {
    scrollTicking = false;
    var doc = document.documentElement;
    var scrollable = Math.max(doc.scrollHeight, document.body ? document.body.scrollHeight : 0) - window.innerHeight;
    if (scrollable < 200) return; // page too short to be meaningful
    var pct = Math.min(100, Math.round((window.scrollY / scrollable) * 100));
    for (var i = 0; i < milestones.length; i++) {
      var m = milestones[i];
      if (pct >= m - 2 && !reached[m]) {
        reached[m] = true;
        track("scroll_depth", {
          percent_scrolled: m,
          project_slug: isCaseStudy ? currentSlug : undefined
        });
      }
    }
  }
  window.addEventListener("scroll", function () {
    if (!scrollTicking) {
      scrollTicking = true;
      (window.requestAnimationFrame || setTimeout)(checkScroll);
    }
  }, { passive: true });

  // Which named sections of a case study get seen (fires once per section).
  var sectionObserver = null;
  function observeSections() {
    if (sectionObserver) { sectionObserver.disconnect(); sectionObserver = null; }
    if (!isCaseStudy || !("IntersectionObserver" in window)) return;
    // Hand-built pages use <section id>; Framer pages (Dive) use plain ids.
    var sections = document.querySelectorAll(
      "section[id], [data-analytics-section]," +
      "#problem,#research,#analysis,#synthesis,#ideation,#solution,#evaluation,#diveabout,#contact"
    );
    var seen = {};
    var slug = currentSlug;
    var io = sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.getAttribute("data-analytics-section") || entry.target.id;
        if (!id || seen[id]) return;
        seen[id] = true;
        io.unobserve(entry.target);
        track("case_study_section_view", { project_slug: slug, section_id: id });
      });
    }, { threshold: 0, rootMargin: "0px 0px -25% 0px" });
    Array.prototype.forEach.call(sections, function (s) { io.observe(s); });
  }

  // Runs on first load and again whenever the path changes in place.
  function startPage() {
    currentSlug = slugFromPath(location.pathname);
    isCaseStudy = !!CASE_STUDIES[currentSlug];
    reached = {};
    gtag("set", { page_type: pageType() });
    clarity("set", "page_type", pageType());
    if (isCaseStudy) {
      clarity("set", "project", currentSlug);
      track("case_study_view", {
        project_slug: currentSlug,
        project_name: CASE_STUDIES[currentSlug]
      });
    }
    // Framer hydrates/renders after load; give it a moment before looking for sections.
    setTimeout(observeSections, 800);
  }

  onReady(startPage);

  // Framer's router moves between Home and Dive with history.pushState, no
  // reload. GA4's enhanced measurement already records those page views
  // ("Page changes based on browser history events"); here we only reset
  // our own per-page state. Hash-only changes (#work, #connect) are ignored.
  var lastPath = location.pathname;
  function onRouteChange() {
    if (location.pathname === lastPath) return;
    lastPath = location.pathname;
    startPage();
  }
  ["pushState", "replaceState"].forEach(function (fn) {
    var orig = history[fn];
    if (typeof orig !== "function") return;
    history[fn] = function () {
      var ret = orig.apply(this, arguments);
      setTimeout(onRouteChange, 0);
      return ret;
    };
  });
  window.addEventListener("popstate", function () { setTimeout(onRouteChange, 0); });

  // ---------------------------------------------------------------------------
  // Click tracking (delegated, so it survives Framer re-renders)
  // ---------------------------------------------------------------------------
  function handleClick(ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
    if (!a) return;
    var raw = a.getAttribute("href") || "";
    if (!raw || /^#svg/.test(raw)) return;

    var url;
    try { url = new URL(raw, location.href); } catch (e) { return; }

    var loc = linkLocation(a);
    var type = linkType(url);
    var h = url.hostname.replace(/^www\./, "");
    var isInternal = (url.protocol === "http:" || url.protocol === "https:") &&
      (url.hostname === location.hostname || CONFIG.SITE_HOSTS.indexOf(url.hostname) !== -1);

    // 1. Project / case-study cards
    var targetSlug = isInternal ? slugFromPath(url.pathname) : null;
    var isProjectCard = (isInternal && CASE_STUDIES[targetSlug] && targetSlug !== currentSlug) ||
      type === "behance_project";
    if (isProjectCard) {
      // Homepage project cards are the links with a custom Framer cursor.
      var cards = Array.prototype.slice.call(document.querySelectorAll("a[data-framer-cursor]"));
      var pos = cards.indexOf(a);
      track("project_click", {
        project_slug: projectSlugFromUrl(url),
        project_name: projectNameFromUrl(url),
        project_destination: type === "behance_project" ? "behance" : "case_study",
        project_position: pos >= 0 ? pos + 1 : undefined,
        link_location: loc
      });
      clarity("set", "clicked_project", projectSlugFromUrl(url));
      if (!isInternal) {
        track("external_link_click", { link_type: type, link_domain: h, link_location: loc });
      }
      return;
    }

    // 2. CV / résumé
    if (type === "cv" || /\.pdf($|\?)/i.test(url.pathname) && /cv|resume/i.test(url.pathname)) {
      track("cv_download", { link_location: loc, file_host: h || "site" });
      clarity("upgrade", "cv_download"); // keep this recording
      return;
    }

    // 3. Email
    if (type === "email") {
      track("email_click", { link_location: loc });
      track("contact_click", { contact_method: "email", link_location: loc });
      clarity("upgrade", "contact_click");
      return;
    }

    // 4. LinkedIn
    if (type === "linkedin") {
      track("linkedin_click", { link_location: loc });
      track("contact_click", { contact_method: "linkedin", link_location: loc });
      track("external_link_click", { link_type: type, link_domain: h, link_location: loc });
      clarity("upgrade", "contact_click");
      return;
    }

    // 5. In-page "Connect" / "Contact" navigation
    if (isInternal && /^#(connect|contact)$/.test(url.hash)) {
      track("contact_click", { contact_method: "connect_section", link_location: loc });
      return;
    }

    // 6. Any other outbound link (Behance profile, Framer, ...)
    if (!isInternal && (url.protocol === "http:" || url.protocol === "https:")) {
      track("external_link_click", { link_type: type, link_domain: h, link_location: loc });
    }
  }

  // Listen on window in the capture phase: Framer's router stops propagation
  // of link clicks at the window level, so a document listener never sees them.
  window.addEventListener("click", handleClick, true);
  // Middle-click opens in a new tab without a "click" event.
  window.addEventListener("auxclick", function (ev) { if (ev.button === 1) handleClick(ev); }, true);

  // Small public hook so page scripts can add their own events later:
  //   window.trackEvent("prototype_open", { project_slug: "smart-seva" })
  window.trackEvent = function (name, params) { track(name, params || {}); };

  log("init", isProduction ? "production" : "debug (no data sent)", {
    ga: CONFIG.GA_MEASUREMENT_ID,
    clarity: CONFIG.CLARITY_PROJECT_ID ? (clarityOn ? "on" : "configured, off on this host") : "not configured"
  });
})();
