/* Personal homepage — small, dependency-free enhancements.
   Everything still reads fine with JavaScript turned off. */
(function () {
  "use strict";
  var root = document.documentElement;

  /* ---------- Dark / light toggle (remembers the choice) ---------- */
  var themeBtn = document.querySelector(".theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  /* ---------- E-mail: build the address only in the browser ---------- */
  document.querySelectorAll(".js-email").forEach(function (el) {
    var addr = el.getAttribute("data-user") + "@" + el.getAttribute("data-domain");
    el.textContent = addr;
    el.setAttribute("href", "mailto:" + addr);
  });

  /* ---------- Footer year ---------- */
  document.querySelectorAll(".js-year").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- News: show the first N items, then "Show all" ---------- */
  var news = document.querySelector(".news");
  var newsBtn = document.querySelector(".js-news-toggle");
  if (news && newsBtn) {
    var limit = parseInt(news.getAttribute("data-limit"), 10) || 5;
    var items = news.querySelectorAll("li");
    if (items.length > limit) {
      var expanded = false;
      var render = function () {
        items.forEach(function (li, i) { li.classList.toggle("is-collapsed", !expanded && i >= limit); });
        newsBtn.textContent = expanded ? "Show less" : "Show all news (" + items.length + ")";
      };
      newsBtn.hidden = false;
      newsBtn.addEventListener("click", function () { expanded = !expanded; render(); });
      render();
    }
  }

  /* ---------- Publications: Selected / All ---------- */
  var pubs = document.querySelectorAll(".pub");
  var segBtns = document.querySelectorAll(".seg [data-filter]");
  var nSel = document.querySelectorAll(".pub[data-selected]").length;
  if (segBtns.length && nSel === pubs.length) {
    // Every paper is "selected": the switch would do nothing, so hide it.
    segBtns[0].closest(".seg").hidden = true;
  } else if (pubs.length && segBtns.length) {
    segBtns.forEach(function (b) {
      var n = b.getAttribute("data-filter") === "all" ? pubs.length : nSel;
      var c = document.createElement("span");
      c.className = "count";
      c.textContent = n;
      b.appendChild(c);
    });
    var applyFilter = function (mode) {
      pubs.forEach(function (p) {
        p.classList.toggle("is-filtered", mode === "selected" && !p.hasAttribute("data-selected"));
      });
      segBtns.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-filter") === mode));
      });
    };
    segBtns.forEach(function (b) {
      b.addEventListener("click", function () { applyFilter(b.getAttribute("data-filter")); });
    });
    // A link straight to a non-selected paper (e.g. #pub-3) shows everything.
    var hash = location.hash.replace(/[^#\w-]/g, "");
    var target = hash.length > 1 && document.querySelector(".pub" + hash);
    applyFilter(target && !target.hasAttribute("data-selected") ? "all" : "selected");
    // Clicking an in-page link to a hidden paper also switches to "All".
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#pub-"]');
      if (!a) return;
      var p = document.querySelector(a.getAttribute("href"));
      if (p && p.classList.contains("is-filtered")) applyFilter("all");
    });
  }

  /* ---------- BibTeX: show / hide + copy ---------- */
  document.querySelectorAll(".js-bib").forEach(function (btn) {
    var box = btn.closest(".pub-body").querySelector(".bib");
    if (!box) { btn.hidden = true; return; }
    btn.setAttribute("aria-expanded", "false");
    btn.addEventListener("click", function () {
      box.hidden = !box.hidden;
      btn.setAttribute("aria-expanded", String(!box.hidden));
    });
  });

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy") ? resolve() : reject(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }
  document.querySelectorAll(".bib .copy").forEach(function (btn) {
    var label = btn.querySelector("span");
    btn.addEventListener("click", function () {
      var text = btn.parentNode.querySelector("pre").textContent;
      copyText(text).then(function () {
        label.textContent = "Copied";
        setTimeout(function () { label.textContent = "Copy"; }, 1500);
      }, function () {});
    });
  });

  /* ---------- Teaser video on hover (set data-video="assets/video/xxx.mp4") ---------- */
  document.querySelectorAll(".pub-thumb[data-video]").forEach(function (thumb) {
    var src = thumb.getAttribute("data-video");
    if (!src) return;
    var video = null;
    var pub = thumb.closest(".pub") || thumb;
    pub.addEventListener("mouseenter", function () {
      if (!video) {
        video = document.createElement("video");
        video.src = src;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "auto";
        thumb.appendChild(video);
      }
      var p = video.play();
      if (p && p.then) p.then(function () { thumb.classList.add("is-playing"); }, function () {});
      else thumb.classList.add("is-playing");
    });
    pub.addEventListener("mouseleave", function () {
      if (!video) return;
      video.pause();
      thumb.classList.remove("is-playing");
    });
  });

  /* ---------- Top bar: hairline + small name once the hero has scrolled away ---------- */
  var topbar = document.querySelector(".topbar");
  var heroName = document.querySelector(".hero .name");
  if (topbar) {
    var onScroll = function () {
      var limit = heroName ? heroName.getBoundingClientRect().bottom + window.scrollY - 60 : 200;
      topbar.classList.toggle("is-scrolled", window.scrollY > limit);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Highlight the current section in the top bar ---------- */
  var tocLinks = document.querySelectorAll(".toc a");
  if (tocLinks.length && "IntersectionObserver" in window) {
    var byId = {};
    tocLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var setActive = function (id) {
      tocLinks.forEach(function (a) { a.classList.toggle("active", a === byId[id]); });
    };
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(byId).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) obs.observe(s);
    });
    // At the very bottom the last short sections never reach the trigger line.
    window.addEventListener("scroll", function () {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        setActive(tocLinks[tocLinks.length - 1].getAttribute("href").slice(1));
      }
    }, { passive: true });
  }
})();
