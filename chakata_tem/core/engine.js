/* ⚠ 이 파일은 건드리지 않아도 돼요.
   2-content.js 의 내용으로 각 페이지의 HTML을 만드는 엔진이에요.
   - 미리보기: 브라우저에서 core/render.js 가 이 엔진을 불러 화면을 그려요.
   - 공개용: build.js 가 이 엔진으로 글이 모두 들어간 HTML 파일을 dist 폴더에 만들어요.
     (AI 검색 수집기는 JavaScript를 실행하지 않아서, 공개용은 꼭 dist 폴더를 써야 해요.) */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SiteEngine = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var DAY_ORDER = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  var DAY_KO = { Mo: "월", Tu: "화", We: "수", Th: "목", Fr: "금", Sa: "토", Su: "일" };
  var DAY_SCHEMA = { Mo: "Monday", Tu: "Tuesday", We: "Wednesday", Th: "Thursday", Fr: "Friday", Sa: "Saturday", Su: "Sunday" };

  function arr(a) { return Array.isArray(a) ? a : []; }

  // 카드 위 선 그림 (2-content.js 에서 icon: "glass" 처럼 이름으로 써요)
  var ICONS = {
    glass: '<path d="M5 5h14l-1.6 13.2A2 2 0 0 1 15.4 20H8.6a2 2 0 0 1-2-1.8L5 5z"/><path d="M5.8 11h12.4"/><rect x="9" y="13" width="4" height="4" rx="1"/>',
    cocktail: '<path d="M4 4h16l-8 9z"/><path d="M12 13v7"/><path d="M8 20h8"/><path d="M15 4l2.5-2"/>',
    wine: '<path d="M7.5 3h9l.5 5a5 5 0 0 1-10 0z"/><path d="M12 13v8"/><path d="M8 21h8"/><path d="M7.2 7h9.6"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
    people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.1A5 5 0 0 1 21 19"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    music: '<path d="M9 18V5.5l11-2.5v12.5"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="15.5" r="2.5"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
    leaf: '<path d="M5 19C5 10 11 5 20 4c-.5 9-6 15-15 15z"/><path d="M5 19l8-8"/>',
    chat: '<path d="M4 5h16v11H9.5L5 20v-4H4z"/>',
    pin: '<path d="M12 21s-7-6.3-7-11.2a7 7 0 0 1 14 0C19 14.7 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.5"/>',
  };
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }

  function fullAddress(B) {
    var a = (B && B.address) || {};
    return [a.region, a.locality, a.street].filter(Boolean).join(" ");
  }

  // 요일 이름: 3일 이상 이어지면 "월~금", 아니면 "월·수·목·일"
  function dayLabel(days) {
    var idx = days.map(function (d) { return DAY_ORDER.indexOf(d); }).sort(function (a, b) { return a - b; });
    var runs = [], k = 0;
    while (k < idx.length) {
      var e = k;
      while (e + 1 < idx.length && idx[e + 1] === idx[e] + 1) e++;
      if (e - k >= 2) runs.push(DAY_KO[DAY_ORDER[idx[k]]] + "~" + DAY_KO[DAY_ORDER[idx[e]]]);
      else for (var m = k; m <= e; m++) runs.push(DAY_KO[DAY_ORDER[idx[m]]]);
      k = e + 1;
    }
    return runs.join("·");
  }

  // 영업시간 → 사람이 읽는 글. 시간이 같은 요일끼리 묶어요 (예: 월·수·목·일 19:00~01:00)
  function formatHours(B) {
    var open = {};
    arr(B && B.hours).forEach(function (h) {
      arr(h.days).forEach(function (d) { if (DAY_KO[d]) open[d] = h.opens + "~" + h.closes; });
    });
    var groups = [], byTime = {};
    DAY_ORDER.forEach(function (d) {
      if (!open[d]) return;
      if (!byTime[open[d]]) { byTime[open[d]] = { time: open[d], days: [] }; groups.push(byTime[open[d]]); }
      byTime[open[d]].days.push(d);
    });
    var lines = groups.map(function (g) { return (g.days.length === 7 ? "매일" : dayLabel(g.days)) + " " + g.time; });
    var closed = DAY_ORDER.filter(function (d) { return !open[d]; }).map(function (d) { return DAY_KO[d] + "요일"; });
    return {
      lines: lines.join("\n"),
      closed: closed.length ? "매주 " + closed.join(", ") : "",
      oneLine: lines.join(" · ") + (closed.length ? " · " + closed.map(function (c) { return c.slice(0, 1); }).join("·") + "요일 휴무" : ""),
      has: lines.length > 0,
    };
  }


  function intlPhone(p) {
    var digits = String(p || "").replace(/[^0-9+]/g, "");
    if (!digits) return "";
    if (digits.charAt(0) === "+") return String(p).trim();
    return "+82-" + String(p).trim().replace(/^0/, "");
  }
  // "14,000원" → 14000. "14,000원부터", "14,000~19,000원" 처럼 숫자가 하나로 정해지지 않으면 null
  function priceNumber(p) {
    var m = String(p == null ? "" : p).trim().match(/^₩?\s*([0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)\s*(?:원|KRW)?$/i);
    return m ? parseInt(m[1].replace(/,/g, ""), 10) : null;
  }
  // "16,000~22,000원" 처럼 범위로 적은 가격 → [16000, 22000] (아니면 null)
  function priceRange(p) {
    var m = String(p == null ? "" : p).trim().match(/^₩?\s*([0-9][0-9,]*)\s*(?:원)?\s*[~～]\s*₩?\s*([0-9][0-9,]*)\s*(?:원|KRW)?$/i);
    if (!m) return null;
    var lo = parseInt(m[1].replace(/,/g, ""), 10), hi = parseInt(m[2].replace(/,/g, ""), 10);
    return lo > 0 && hi >= lo ? [lo, hi] : null;
  }
  // 주의사항 글을 한 줄짜리 설명으로 (구조화 데이터용): 첫 줄, 표시(- * **) 없이
  function notesFirstLine(notes) {
    var lines = Array.isArray(notes) ? notes : String(notes || "").split("\n");
    for (var i = 0; i < lines.length; i++) {
      var s = String(lines[i]).trim().replace(/^[-*]\s+/, "").replace(/\*\*/g, "");
      if (s) return s;
    }
    return "";
  }
  // 공개용 주소에서 .html 을 떼요 (Vercel cleanUrls 와 같은 규칙): menu.html → menu, index.html → "" (홈)
  // 페이지 파일이 아니면 null
  function cleanPath(p) {
    var m = String(p == null ? "" : p).trim().match(/^(?:\.\/|\/)?([A-Za-z0-9_-]+)\.html((?:[?#].*)?)$/);
    if (!m) return null;
    return (m[1] === "index" ? "" : m[1]) + (m[2] || "");
  }
  function isDate(d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d || "")); }
  function maxDate(list) {
    return list.filter(isDate).sort().pop() || "";
  }
  // 페이지 내용이 실제로 바뀐 날짜 (sitemap lastmod, WebPage dateModified). 모르면 "" (빌드한 날짜는 쓰지 않아요)
  function lastmodFor(SITE, pageKey, articleSlug) {
    var pages = SITE.pages || {}, page = pages[pageKey] || {};
    var guides = arr((SITE.guides || {}).items);
    if (articleSlug) {
      var it = guides.filter(function (g) { return g.slug === articleSlug; })[0];
      return it && isDate(it.updated) ? it.updated : "";
    }
    var dates = [page.updated];
    var secs = arr(page.sections);
    if (secs.indexOf("menu") >= 0) dates.push((SITE.menu || {}).updated);
    if (secs.indexOf("guides") >= 0) guides.forEach(function (g) { dates.push(g.updated); });
    return maxDate(dates);
  }

  // ---------- 한 페이지를 만들 때 쓰는 도구 모음 ----------
  function createContext(SITE, pageKey, opts) {
    var b = SITE.brand || {}, C = SITE.contact || {}, B = SITE.business || {};
    var ctx = { S: SITE, b: b, C: C, B: B, pageKey: pageKey, mode: opts.mode || "preview", n: 0 };
    ctx.fill = function (t) { return String(t == null ? "" : t).replace(/\{name\}/g, b.name || ""); };
    ctx.t = function (t) { return esc(ctx.fill(t)); };
    ctx.base = String(SITE.siteUrl || "").replace(/\/+$/, "");
    ctx.abs = function (p) {
      if (p == null) return "";
      if (p === "") return ctx.base + "/";
      if (/^https?:/i.test(p)) return p;
      var cp = cleanPath(p);
      if (cp !== null) return ctx.base + "/" + cp;
      return ctx.base + "/" + String(p).replace(/^\.?\//, "");
    };

    var ig = String(C.instagramId || "").replace(/^@/, "").trim();
    var q = encodeURIComponent(fullAddress(B) || b.name || "");
    ctx.links = {
      instagram: ig ? "https://www.instagram.com/" + encodeURIComponent(ig) + "/" : "",
      dm: ig ? "https://ig.me/m/" + encodeURIComponent(ig) : "",
      phone: C.phone ? "tel:" + String(C.phone).replace(/[^0-9+]/g, "") : "",
      map: C.naverMapLink || "https://map.naver.com/p/search/" + q,
      kakao: C.kakaoMapLink || "https://map.kakao.com/link/search/" + q,
      // 후기 페이지의 '전체 리뷰 보기' (실제 주소가 있을 때만)
      naverReview: C.naverReviewLink || "",
      googleReview: C.googleReviewLink || C.googleMapLink || "",
      kakaoReview: C.kakaoReviewLink || C.kakaoMapLink || "",
    };
    ctx.url = function (u) {
      u = String(u || "").trim();
      if (u.charAt(0) === "@") return ctx.links[u.slice(1)] || "";
      if (/^(javascript|data|vbscript):/i.test(u)) return "";
      // 미리보기에서는 가이드 글 주소(guide-주소.html)를 guide.html?a=주소 로 바꿔요
      var gm = u.match(/^(?:\.\/)?guide-([a-z0-9-]+)\.html(#.*)?$/);
      if (gm && ctx.mode !== "static") return ctx.articleHref(gm[1]) + (gm[2] || "");
      // 공개용에서는 .html 없는 주소로: index.html → /, menu.html → /menu (vercel.json cleanUrls)
      if (ctx.mode === "static") {
        var cp = cleanPath(u);
        if (cp !== null) return "/" + cp;
      }
      return u;
    };
    ctx.a = function (href, cls, inner, extra) {
      var h = ctx.url(href);
      if (!h || !inner) return "";
      var ext = /^https?:/i.test(h);
      return '<a href="' + esc(h) + '"' + (cls ? ' class="' + cls + '"' : "") +
        (ext ? ' target="_blank" rel="noopener"' : "") + (extra || "") + ">" + inner + "</a>";
    };
    ctx.btn = function (bt, cls) { return bt && bt.text ? ctx.a(bt.link, cls, ctx.t(bt.text)) : ""; };
    // 사진: build.js 가 알려준 크기(width/height)와 가벼운 사진(srcset)이 있으면 함께 넣어요
    // o.priority: 첫 화면 큰 사진 (먼저 받기) / o.sizes: 화면에서 차지하는 폭
    ctx.images = opts.images || {};
    ctx.img = function (src, alt, cls, eager, o) {
      if (!src) return "";
      o = o || {};
      var info = ctx.images[String(src).replace(/^\.?\//, "")] || {};
      var attrs = ' src="' + esc(info.src || src) + '"';
      if (info.srcset) attrs += ' srcset="' + esc(info.srcset) + '" sizes="' + esc(o.sizes || "100vw") + '"';
      attrs += ' alt="' + ctx.t(alt || "") + '"' + (cls ? ' class="' + cls + '"' : "");
      if (info.width && info.height) attrs += ' width="' + info.width + '" height="' + info.height + '"';
      if (o.priority) attrs += ' fetchpriority="high"';
      else if (!eager) attrs += ' loading="lazy" decoding="async"';
      return "<img" + attrs + " onerror=\"this.classList.add('img-missing');this.removeAttribute('src')\">";
    };
    ctx.articleHref = function (slug) {
      return ctx.mode === "static" ? "/guide-" + slug : "guide.html?a=" + encodeURIComponent(slug);
    };
    // 섹션 제목: 왼쪽 정렬. action 은 제목 오른쪽(휴대폰은 아래)에 붙는 버튼·링크
    ctx.head = function (d, action) {
      return '<div class="section-head"><div class="section-head-text">' +
        '<h2 class="section-title">' + ctx.t(d.title) + "</h2>" +
        (d.subtitle ? '<p class="section-sub">' + ctx.t(d.subtitle) + "</p>" : "") + "</div>" +
        (action ? '<div class="section-action">' + action + "</div>" : "") + "</div>";
    };
    // 섹션: 흰색 → 연회색 순서로 번갈아 칠해요. theme: "dark" 면 네이비.
    // o.split: 왼쪽 제목 + 오른쪽 내용 / o.action: 제목 옆 버튼 / o.wrap: 좁은 폭("narrow")
    ctx.section = function (id, d, inner, o) {
      o = o || {};
      var turn = ctx.n++ % 2;
      var theme = d && d.theme === "dark" ? " dark" : (d && d.theme === "gray") || (!(d && d.theme) && turn === 1) ? " gray" : "";
      var head = d && d.title ? ctx.head(d, o.action) : "";
      var body = o.split && head
        ? '<div class="split"><div class="split-head">' + head + "</div><div class=\"split-body\">" + inner + "</div></div>"
        : head + inner;
      return '<section class="section' + theme + '" id="' + id + '"><div class="wrap' + (o.wrap ? " " + o.wrap : "") + '">' +
        body + "</div></section>";
    };
    ctx.icon = function (name) {
      if (!name) return "";
      if (/[\/.]/.test(name)) return ctx.img(name, "", "icon icon-img");
      var p = ICONS[name];
      return p ? '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>" : "";
    };
    ctx.infoList = function (rows) {
      var out = "";
      arr(rows).forEach(function (r) {
        if (!r || !r.value) return;
        out += '<div class="info-row"><dt>' + ctx.t(r.label) + "</dt><dd>" + (r.html || ctx.t(r.value)) + "</dd></div>";
      });
      return out ? '<dl class="info-list">' + out + "</dl>" : "";
    };
    // 베이스 술 · 맛 · 도수를 한 줄로
    ctx.tags = function (list, strength) {
      var label = ((SITE.menu || {}).strengthLabel) || "도수";
      var parts = arr(list).filter(Boolean).map(function (t) { return ctx.t(t); });
      if (strength) parts.push('<span class="meta-strength">' + ctx.t(label + " " + strength) + "</span>");
      return parts.length ? '<p class="meta">' + parts.join('<span class="dot" aria-hidden="true"> · </span>') + "</p>" : "";
    };
    // 제목 옆에 붙는 버튼
    ctx.more = function (href, text) {
      return ctx.a(href, "button button-ghost button-small", ctx.t(text));
    };
    // 글자 링크 (화살표)
    ctx.textLink = function (href, text) {
      return ctx.a(href, "text-link", ctx.t(text) + ' <span aria-hidden="true">→</span>');
    };
    return ctx;
  }

  // ---------- 섹션 ----------
  var builders = {

    hero: function (ctx, h) {
      var hrs = formatHours(ctx.B);
      var note = h.note || (hrs.has ? hrs.oneLine : "");
      var top = h.showLogo && ctx.b.logo
        ? ctx.img(ctx.b.logo, ctx.b.name + " 로고", "hero-logo", true)
        : (h.label ? '<p class="hero-eyebrow">' + ctx.t(h.label) + "</p>" : "");
      // 사진: imageMobile 이 있으면 휴대폰·태블릿(1099px 이하)에서는 세로 사진을 써요
      var heroImg = ctx.img(h.image, h.imageAlt, "hero-bg", true, { priority: true, sizes: "100vw" });
      if (h.image && h.imageMobile) {
        var mi = ctx.images[String(h.imageMobile).replace(/^\.?\//, "")] || {};
        heroImg = '<picture class="hero-pic"><source media="(max-width: 1099px)" srcset="' + esc(mi.srcset || mi.src || h.imageMobile) + '"' +
          (mi.srcset ? ' sizes="100vw"' : "") + (mi.width && mi.height ? ' width="' + mi.width + '" height="' + mi.height + '"' : "") + ">" + heroImg + "</picture>";
      }
      return '<section class="hero" id="hero">' + heroImg +
        '<div class="hero-dim"></div><div class="wrap"><div class="hero-content">' + top +
        '<h1 class="hero-title title-font">' + ctx.t(h.title) + "</h1>" +
        (h.description ? '<p class="hero-desc">' + ctx.t(h.description) + "</p>" : "") +
        '<div class="button-row">' + ctx.btn(h.primaryButton, "button") + ctx.btn(h.secondaryButton, "button button-light") + "</div>" +
        (note ? '<p class="hero-note">' + ctx.t(note) + "</p>" : "") +
        "</div></div></section>";
    },

    audience: function (ctx, a) {
      var cards = arr(a.items).map(function (it) {
        return '<article class="icon-card">' + ctx.icon(it.icon) +
          '<h3 class="icon-card-title">' + ctx.t(it.who) + "</h3>" +
          (it.situation ? '<p class="icon-card-text">' + ctx.t(it.situation) + "</p>" : "") + "</article>";
      }).join("");
      return ctx.section("audience", a, '<div class="icon-grid">' + cards + "</div>", { split: true });
    },

    signature: function (ctx, s) {
      var cards = arr(s.items).map(function (it) {
        return '<article class="item' + (it.image ? "" : " item-text-only") + '">' + (it.image ? '<div class="media media-tall">' + ctx.img(it.image, it.name, "media-img") + "</div>" : "") +
          '<div class="item-row"><h3 class="item-title">' + ctx.t(it.name) + '</h3><span class="price">' + ctx.t(it.price) + "</span></div>" +
          (it.description ? '<p class="item-text">' + ctx.t(it.description) + "</p>" : "") +
          ctx.tags([it.base].concat(arr(it.tags)), it.strength) + "</article>";
      }).join("");
      var more = s.moreButton ? ctx.more(s.moreButton.link, s.moreButton.text) : "";
      return ctx.section("signature", s, '<div class="item-grid">' + cards + "</div>", { action: more, split: !!s.split });
    },

    features: function (ctx, f) {
      var cards = arr(f.items).map(function (it) {
        return '<article class="item' + (it.image ? "" : " item-text-only") + '">' + (it.image ? '<div class="media">' + ctx.img(it.image, it.feature, "media-img") + "</div>" : "") +
          '<h3 class="item-title">' + ctx.t(it.feature) + "</h3>" +
          (it.benefit ? '<p class="item-text">' + ctx.t(it.benefit) + "</p>" : "") + "</article>";
      }).join("");
      return ctx.section("features", f, '<div class="item-grid">' + cards + "</div>");
    },

    space: function (ctx, s) {
      var cards = arr(s.items).map(function (it) {
        return '<article class="item' + (it.image ? "" : " item-text-only") + '">' + (it.image ? '<div class="media media-wide">' + ctx.img(it.image, it.name, "media-img") + "</div>" : "") +
          '<div class="item-row"><h3 class="item-title">' + ctx.t(it.name) + "</h3>" + (it.seats ? '<span class="item-sub">' + ctx.t(it.seats) + "</span>" : "") + "</div>" +
          (it.description ? '<p class="item-text">' + ctx.t(it.description) + "</p>" : "") + "</article>";
      }).join("");
      return ctx.section("space", s, '<div class="item-grid">' + cards + "</div>" + (s.note ? '<p class="section-note">' + ctx.t(s.note) + "</p>" : ""));
    },

    // 우리 바 이야기: 글 + 사진(선택)
    about: function (ctx, a) {
      var photo = a.image ? '<figure class="about-photo">' + ctx.img(a.image, a.imageAlt || "", "about-photo-img", false, { sizes: "(max-width: 760px) 100vw, 720px" }) + "</figure>" : "";
      return ctx.section("about", a, '<p class="about-story">' + ctx.t(a.story) + "</p>" + photo, { split: true });
    },

    // 홈 대표 후기: featured 인 후기부터 homeCount 개 (없으면 앞에서부터), 아래에 '후기 더 보기'
    // 원문 주소(sourceUrl)가 있는 후기는 누르면 그 주소로 가요.
    reviewsPreview: function (ctx, p) {
      var r = ctx.S.reviews || {};
      if (r.show === false) return "";
      var all = reviewList(r);
      var n = Number(r.homeCount || p.count || 3);
      var picked = all.filter(function (it) { return it.featured; });
      if (!picked.length) picked = all;
      picked = picked.slice(0, n > 0 ? n : 3);
      if (!picked.length) return "";
      var links = reviewLinks(ctx, r);
      var more = ctx.a("reviews.html", "button button-ghost", ctx.t(p.moreText || "후기 더 보기"));
      return ctx.section("reviews-preview", reviewHead(r),
        '<div class="review-grid review-grid-home">' + picked.map(function (it) { return reviewCard(ctx, it, links, {}); }).join("") + "</div>" +
        (more ? '<div class="review-more">' + more + "</div>" : ""));
    },

    faqPreview: function (ctx, p) {
      var f = ctx.S.faq || {};
      if (f.show === false) return "";
      var items = arr(f.items).slice(0, p.count || 3);
      if (!items.length) return "";
      return ctx.section("faq-preview", f, faqList(ctx, items), { split: true, action: ctx.textLink("reviews.html#faq", p.moreText || "질문 더 보기") });
    },

    location: function (ctx, l) {
      var addr = fullAddress(ctx.B);
      var hrs = formatHours(ctx.B);
      var mapQ = l.mapQuery || addr;
      var map = l.mapEmbed && mapQ
        ? '<div class="map"><iframe class="map-frame" src="https://maps.google.com/maps?q=' + encodeURIComponent(mapQ) +
          '&amp;z=16&amp;output=embed" title="' + ctx.t(ctx.b.name + " 위치 지도") + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>'
        : '<div class="map map-empty"><p>지도 자리</p></div>';
      var rows = [];
      if (hrs.has) rows.push({ label: "영업시간", value: hrs.lines });
      if (hrs.closed) rows.push({ label: "휴무일", value: hrs.closed });
      rows = rows.concat(arr(l.info));
      if (ctx.C.phone) rows.push({ label: "전화", value: ctx.C.phone, html: ctx.a("@phone", "info-link", ctx.t(ctx.C.phone)) });
      var body = '<div class="location-body"><p class="address">' + ctx.t(addr) + "</p>" +
        (l.addressDetail ? '<p class="address-detail">' + ctx.t(l.addressDetail) + "</p>" : "") +
        (l.entrance ? '<div class="entrance"><p class="mini-label">입구 찾는 법</p><p>' + ctx.t(l.entrance) + "</p></div>" : "") +
        ctx.infoList(rows) +
        '<div class="button-row">' + ctx.a("@map", "button button-small", "네이버 지도") + ctx.a("@kakao", "button button-small button-ghost", "카카오맵") + "</div></div>";
      return ctx.section("location", l, '<div class="location-grid">' + map + body + "</div>");
    },

    menu: function (ctx, m) {
      var cats = arr(m.categories);
      var out = "";
      // 가격 요약이 없으면 칸 없이 최종 수정일만 작게
      var showUpdated = m.updated && !m.hideUpdated; // hideUpdated: 날짜 글자만 숨기고 검색용 날짜는 그대로
      if (!m.summary && showUpdated) {
        out += '<p class="menu-updated">최종 수정일 <time datetime="' + esc(m.updated) + '">' + esc(m.updated) + "</time></p>";
      } else if (m.summary) {
        out += '<div class="menu-summary">' + (m.summary ? '<ul class="menu-summary-text">' + String(m.summary).split(/\s+·\s+/).map(function (x) { return "<li>" + ctx.t(x) + "</li>"; }).join("") + "</ul>" : "") +
          (showUpdated ? '<p class="updated">최종 수정일 <time datetime="' + esc(m.updated) + '">' + esc(m.updated) + "</time></p>" : "") + "</div>";
      }
      // feature: true 인 분류는 메뉴 위 버튼 없이 따로 보여요
      if (cats.filter(function (c) { return !c.feature; }).length > 1) {
        var chip = function (c, i) { return '<a class="chip" href="#menu-' + (i + 1) + '">' + ctx.t(c.short || c.name) + "</a>"; };
        if (cats.some(function (c) { return c.group; })) {
          // 분류를 묶음(group)별로 한 줄씩: [COCKTAIL 칵테일] [10도 이하] [25도 이하] …
          var groups = [], byName = {};
          cats.forEach(function (c, i) {
            if (c.feature) return;
            var g = c.group || "";
            if (!byName[g]) { byName[g] = { name: g, en: c.groupEn || "", items: [] }; groups.push(byName[g]); }
            if (!byName[g].en && c.groupEn) byName[g].en = c.groupEn;
            byName[g].items.push(chip(c, i));
          });
          out += '<nav class="chips chips-grouped" id="menu-chips" tabindex="-1" aria-label="메뉴 분류">' + groups.map(function (g) {
            return '<div class="chip-group">' +
              (g.name ? '<span class="chip-group-name">' + (g.en ? '<span class="chip-group-en">' + ctx.t(g.en) + "</span>" : "") +
                '<span class="chip-group-ko">' + ctx.t(g.name) + "</span></span>" : "") +
              '<div class="chip-row">' + g.items.join("") + "</div></div>";
          }).join("") + "</nav>";
        } else {
          out += '<nav class="chips" id="menu-chips" tabindex="-1" aria-label="메뉴 분류">' + cats.map(function (c, i) { return c.feature ? "" : chip(c, i); }).join("") + "</nav>";
        }
      }
      // 묶음(group)이 있으면 묶음마다 대제목(예: COCKTAIL 칵테일)을 달아요. 그때 칸 제목은 h3, 메뉴 이름은 h4
      var gname = function (c) { return String((c && c.group) || "").trim(); };
      var grouped = cats.some(gname);
      var h = function (lv) { return "h" + Math.min(6, lv + (grouped ? 1 : 0)); };
      // 메뉴 안내 문구(legend): legendGroup 에 묶음 이름(예: "칵테일")을 적으면 그 대제목 바로 아래, 없으면 맨 위
      var legendGroup = grouped ? String(m.legendGroup || "").trim() : "";
      if (legendGroup && !cats.some(function (c) { return gname(c) === legendGroup; })) legendGroup = "";
      var legendHtml = function (tag, cls) {
        return m.legendTitle
          ? '<div class="legend-block' + (cls ? " " + cls : "") + '"><' + tag + ' class="notes-title legend-title">' + ctx.t(m.legendTitle) + "</" + tag + '><p class="legend">' + ctx.t(m.legend) + "</p></div>"
          : '<p class="legend' + (cls ? " " + cls : "") + '">' + ctx.t(m.legend) + "</p>";
      };
      if (m.legend && !legendGroup) out += legendHtml("h2");
      // 주문 안내(notes): before 에 묶음 이름(예: "위스키")을 적으면 그 대제목 바로 아래, 칸 이름이면 그 칸 바로 위, 없으면 맨 아래
      var n = m.notes;
      var nl = n ? ctx.infoList(n.rows) : "";
      var notesBefore = n && String(n.before || "").trim();
      var notesDone = !nl;
      var notesBlock = function (tag, cls) {
        notesDone = true;
        return '<aside class="notes' + (cls ? " " + cls : "") + '"><' + tag + ' class="notes-title">' + ctx.t(n.title) + "</" + tag + ">" + nl + "</aside>";
      };
      // 주의사항(notes): "- "로 시작하는 줄은 목록, "* "로 시작하는 줄은 강조 문단, **글자**는 굵게
      var notesHtml = function (notes) {
        var lines = Array.isArray(notes) ? notes : String(notes || "").split("\n");
        var html = "", items = [];
        var rich = function (x) { return ctx.t(x).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>"); };
        var flush = function () { if (items.length) { html += '<ul class="menu-notes-list">' + items.join("") + "</ul>"; items = []; } };
        lines.forEach(function (line) {
          var x = String(line).trim();
          if (/^-\s+/.test(x)) { items.push("<li>" + rich(x.replace(/^-\s+/, "")) + "</li>"); return; }
          flush();
          if (!x) return;
          if (/^\*\s+/.test(x)) html += '<p class="menu-notes-point">' + rich(x.replace(/^\*\s+/, "")) + "</p>";
          else html += "<p>" + rich(x) + "</p>";
        });
        flush();
        return html ? '<div class="menu-notes">' + (m.notesLabel ? '<p class="menu-notes-label">' + ctx.t(m.notesLabel) + "</p>" : "") + html + "</div>" : "";
      };
      var curGroup = "", groupNo = 0, groupOpen = false;
      cats.forEach(function (c, i) {
        // 묶음이 바뀌면 대제목. 묶음이 빈 칸(예: 따로 보이는 메뉴)은 앞 묶음에 이어서 보여요
        var g = gname(c);
        if (g && g !== curGroup) {
          if (groupOpen) out += "</div>";
          curGroup = g; groupNo += 1; groupOpen = true;
          var en = c.groupEn || (cats.filter(function (x) { return gname(x) === g && x.groupEn; })[0] || {}).groupEn || "";
          out += '<div class="menu-group" id="menu-group-' + groupNo + '"><div class="menu-group-head">' +
            (en ? '<p class="menu-group-en" aria-hidden="true">' + ctx.t(en) + "</p>" : "") +
            '<h2 class="menu-group-title">' + ctx.t(g) + "</h2></div>";
          if (m.legend && legendGroup === g) out += legendHtml("h3", "menu-group-intro");
          if (!notesDone && notesBefore === g) out += notesBlock("h3", "menu-group-intro");
        }
        if (!notesDone && notesBefore && [c.group, c.name, c.short].some(function (x) { return String(x || "").trim() === notesBefore; })) out += notesBlock(h(2), "notes-inline");
        var photos = arr(c.items).some(function (it) { return it.image; });
        // 같은 칸에 병 가격이 있는 메뉴가 하나라도 있으면 '잔'·'병' 표시를 붙여요 (잔만, 병만 파는 메뉴도 헷갈리지 않게)
        var labeled = arr(c.items).some(function (it) { return it.bottlePrice; });
        // sub(작은 제목)가 있으면 칸 안에서 나눠 보여요 (예: 와인 → 화이트 와인 / 레드 와인). 그때 메뉴 이름은 h4
        var subbed = arr(c.items).some(function (it) { return it.sub; });
        var itemHtml = function (it, tag, cls) {
          tag = tag || (subbed ? h(4) : h(3));
          var price = labeled
            ? (it.price ? '<span class="price-line"><small>' + ctx.t(m.glassLabel || "잔") + "</small> " + ctx.t(it.price) + "</span>" : "") +
              (it.bottlePrice ? '<span class="price-line"><small>' + ctx.t(m.bottleLabel || "병") + "</small> " + ctx.t(it.bottlePrice) + "</span>" : "")
            : ctx.t(it.price);
          return '<article class="' + (cls || "menu-item") + '">' + (photos ? '<div class="menu-media">' + ctx.img(it.image, it.name, "menu-img") + "</div>" : "") +
            '<div class="menu-top"><' + tag + ' class="menu-name">' + ctx.t(it.name) + (it.badge ? ' <span class="badge">' + ctx.t(it.badge) + "</span>" : "") + "</" + tag + ">" +
            '<span class="menu-price">' + price + "</span></div>" +
            (it.description ? '<p class="menu-desc">' + ctx.t(it.description) + "</p>" : "") +
            ctx.tags([it.base].concat(arr(it.tags)), it.strength) + (it.notes ? notesHtml(it.notes) : "") + "</article>";
        };
        // feature: 버튼 없이 따로 크게 보이는 칸. 메뉴가 하나면 그 메뉴 이름이 칸 제목(h2)이 돼요
        if (c.feature) {
          var one = arr(c.items).length === 1;
          out += '<div class="menu-cat menu-feature" id="menu-' + (i + 1) + '">' +
            (one ? "" : '<div class="menu-cat-head"><' + h(2) + ' class="menu-cat-title">' + ctx.t(c.name) + "</" + h(2) + "></div>") +
            (c.description ? '<p class="menu-cat-desc menu-feature-desc">' + ctx.t(c.description) + "</p>" : "") +
            arr(c.items).map(function (it) { return itemHtml(it, one ? h(2) : h(3), "menu-item menu-feature-card"); }).join("") + "</div>";
          return;
        }
        var listCls = photos ? "menu-cards" : "menu-list";
        var body;
        if (subbed) {
          var subs = [];
          arr(c.items).forEach(function (it) {
            var key = String(it.sub || "").trim();
            var g = subs.filter(function (x) { return x.name === key; })[0];
            if (!g) { g = { name: key, items: [] }; subs.push(g); }
            g.items.push(it);
          });
          body = subs.map(function (g) {
            return '<div class="menu-sub">' + (g.name ? "<" + h(3) + ' class="menu-sub-title">' + ctx.t(g.name) + "</" + h(3) + ">" : "") +
              '<div class="' + listCls + '">' + g.items.map(function (it) { return itemHtml(it); }).join("") + "</div></div>";
          }).join("");
        } else {
          body = '<div class="' + listCls + '">' + arr(c.items).map(function (it) { return itemHtml(it); }).join("") + "</div>";
        }
        out += '<div class="menu-cat" id="menu-' + (i + 1) + '"><div class="menu-cat-head"><' + h(2) + ' class="menu-cat-title">' + ctx.t(c.name) + "</" + h(2) + ">" +
          (c.description ? '<p class="menu-cat-desc">' + ctx.t(c.description) + "</p>" : "") + "</div>" + body + "</div>";
      });
      if (groupOpen) out += "</div>";
      if (!notesDone) out += notesBlock(grouped ? "h2" : "h3");
      // '맨 위로' 버튼: 메뉴 분류 버튼이 화면 위로 지나가면 오른쪽 아래에 나타나요 (core/site.js)
      if (out.indexOf('id="menu-chips"') >= 0) {
        out += '<button type="button" class="to-top" data-to-top="menu-chips" aria-label="메뉴 분류로 올라가기" title="맨 위로" hidden>' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
      }
      return ctx.section("menu", null, out);
    },

    events: function (ctx, e) {
      var items = arr(e.items).map(function (it) {
        return '<li class="event"><p class="event-date">' + ctx.t(it.date) + '</p><div><h3 class="event-title">' + ctx.t(it.title) + "</h3>" +
          (it.description ? '<p class="event-desc">' + ctx.t(it.description) + "</p>" : "") + "</div></li>";
      }).join("");
      var body = items ? '<ul class="event-list">' + items + "</ul>" : '<p class="section-note">' + ctx.t(e.emptyText) + "</p>";
      return ctx.section("events", e, body, { action: ctx.more("@instagram", e.moreText || "인스타그램에서 소식 보기") });
    },

    guides: function (ctx, g) {
      var cards = arr(g.items).map(function (it) {
        return '<a class="guide-card' + (it.image ? " has-thumb" : "") + '" href="' + esc(ctx.articleHref(it.slug)) + '">' +
          (it.image ? '<div class="guide-thumb">' + ctx.img(it.image, it.imageAlt || it.title, "guide-thumb-img", false, { sizes: "(max-width: 760px) 100vw, 400px" }) + "</div>" : "") +
          '<h2 class="guide-title">' + ctx.t(it.title) + "</h2>" +
          '<p class="guide-summary">' + ctx.t(it.summary) + "</p>" +
          '<p class="guide-foot">' + (it.updated ? '<span class="updated">최종 수정일 ' + esc(it.updated) + "</span>" : "") + '<span class="text-link">읽어보기 <span aria-hidden="true">→</span></span></p></a>';
      }).join("");
      return ctx.section("guides", null, '<div class="guide-grid">' + cards + "</div>");
    },

    // 후기 페이지: 카테고리 필터(filter: true 일 때만) → 전체 후기(후기마다 #id) → 후기 요약(선택) → 다른 곳의 전체 리뷰
    // 필터는 편의 기능이에요. 모든 후기는 HTML 에 그대로 들어가서 자바스크립트 없이도 읽혀요.
    reviews: function (ctx, r) {
      if (r.show === false) return "";
      var all = reviewList(r);
      var links = reviewLinks(ctx, r);
      var out = "";
      if (all.length) {
        var cats = arr(r.categories).map(function (c) { return String(c || "").trim(); }).filter(Boolean);
        all.forEach(function (it) { if (it.category && cats.indexOf(it.category) < 0) cats.push(it.category); });
        cats = cats.filter(function (c) { return all.some(function (it) { return it.category === c; }); });
        if (r.filter === true && cats.length > 1) {
          out += '<div class="review-filter" role="group" aria-label="후기 카테고리" hidden>' +
            '<button type="button" class="review-filter-btn" data-filter="" aria-pressed="true">전체</button>' +
            cats.map(function (c) {
              return '<button type="button" class="review-filter-btn" data-filter="' + esc(c) + '" aria-pressed="false">' + ctx.t(c) + "</button>";
            }).join("") + "</div>";
        }
        out += '<div class="review-grid review-grid-all">' + all.map(function (it) { return reviewCard(ctx, it, links, { anchor: true }); }).join("") + "</div>";
        if (r.titleNote) out += '<p class="review-note">' + ctx.t(r.titleNote) + "</p>";
      }
      var sm = r.summary || {};
      var smItems = arr(sm.items).map(function (x) { return String(x || "").trim(); }).filter(Boolean);
      if (sm.show && smItems.length) {
        out += '<div class="review-summary"><h3 class="review-block-title">' + ctx.t(sm.title || "후기에서 자주 언급되는 이야기") + "</h3>" +
          '<ul class="review-summary-list">' + smItems.map(function (x) { return "<li>" + ctx.t(x) + "</li>"; }).join("") + "</ul>" +
          '<p class="review-note">' + ctx.t(sm.description || "실제 고객 후기를 바탕으로 매장에서 정리한 내용이에요.") + "</p></div>";
      }
      if (links.length) {
        out += '<div class="review-external"><h3 class="review-block-title">' + ctx.t(r.externalTitle || "전체 리뷰 보기") + "</h3>" +
          '<div class="review-external-links">' + links.map(function (l) { return ctx.a(l.url, "button button-ghost button-small review-external-btn", ctx.t(l.label)); }).join("") + "</div></div>";
      }
      if (!out) return "";
      return ctx.section("reviews", reviewHead(r), out);
    },

    faq: function (ctx, q) {
      return ctx.section("faq", q, faqList(ctx, arr(q.items)), { split: true });
    },
  };

  // ---------- 후기 ----------
  // 공개할 후기만: show 가 false 가 아니고, 본문이 있고, 게시 허락(permissionConfirmed)이 false 가 아닌 것
  // 예전 칸 이름(name, info)도 그대로 읽어요.
  function reviewList(r) {
    return arr(r && r.items).map(function (it, i) {
      var o = {};
      for (var k in it) if (Object.prototype.hasOwnProperty.call(it, k)) o[k] = it[k];
      var id = String(it.id || "").trim();
      o.id = /^[a-z0-9][a-z0-9-]*$/.test(id) ? id : "review-" + ("00" + (i + 1)).slice(-3);
      o.reviewer = String(it.reviewer || it.name || "").trim();
      o.category = String(it.category || it.info || "").trim();
      o.text = String(it.text || "").trim();
      return o;
    }).filter(function (it) { return it.show !== false && it.text && it.permissionConfirmed !== false; });
  }
  function reviewHead(r) {
    return { title: r.title, subtitle: r.description || r.subtitle, theme: r.theme };
  }
  // 다른 곳의 전체 리뷰 페이지: 실제 주소(https)가 있는 것만
  function reviewLinks(ctx, r) {
    var list = r.externalLinks;
    if (!Array.isArray(list)) {
      list = ctx.C.naverReviewLink ? [{ platform: "네이버 플레이스", label: r.moreButtonText || "네이버 리뷰 보기", url: ctx.C.naverReviewLink, sources: ["네이버 방문자 리뷰", "네이버 리뷰"] }] : [];
    }
    return list.map(function (l) {
      l = l || {};
      return { platform: l.platform || "", label: l.label || ((l.platform || "") + " 리뷰 보기"), url: ctx.url(l.url), sources: arr(l.sources).map(function (x) { return String(x).trim(); }) };
    }).filter(function (l) { return /^https?:\/\//i.test(l.url) && l.label; });
  }
  // 후기 한 개: 카테고리 · 요약 제목(매장) · 사진(선택) · 본문(작성자, blockquote) · 일부 발췌 · 작성자/출처/날짜 · 원문 링크
  function reviewCard(ctx, it, links, o) {
    var src = String(it.source || "").trim();
    var link = "";
    // 원문 주소가 있으면 '원문 보기' 링크를 후기 칸 전체로 넓혀요 (칸 어디를 눌러도 원문이 새 창으로)
    if (it.sourceUrl) {
      link = ctx.a(it.sourceUrl, "review-link review-card-link", "원문 보기", ' aria-label="' + ctx.t((it.reviewer ? it.reviewer + "님 " : "") + "후기 원문 보기" + (src ? " (" + src + ")" : "") + ", 새 창") + '"');
    }
    var linked = !!link;
    if (!link) {
      var pl = links.filter(function (l) { return src && l.sources.indexOf(src) >= 0; })[0];
      if (pl) link = ctx.a(pl.url, "review-link", "전체 리뷰 보기", ' aria-label="' + ctx.t(pl.platform + " 전체 리뷰 보기") + '"');
    }
    var date = String(it.date || "").trim();
    var meta = [
      it.reviewer ? '<span class="review-name">' + ctx.t(it.reviewer) + "</span>" : "",
      src ? "<span>" + ctx.t(src) + "</span>" : "",
      date ? '<time datetime="' + esc(date) + '">' + ctx.t(date) + "</time>" : "",
    ].filter(Boolean).join('<span class="dot" aria-hidden="true"> · </span>');
    var cite = it.sourceUrl ? ctx.url(it.sourceUrl) : "";
    return '<article class="review' + (it.image ? " has-photo" : "") + (linked ? " review-linked" : "") + '"' + (o.anchor ? ' id="' + esc(it.id) + '"' : "") +
      ' data-category="' + esc(it.category) + '">' +
      (it.category ? '<p class="review-cat">' + ctx.t(it.category) + "</p>" : "") +
      (it.title ? '<h3 class="review-title">' + ctx.t(it.title) + "</h3>" : "") +
      (it.image ? '<div class="review-photo">' + ctx.img(it.image, it.imageAlt || "", "review-photo-img", false, { sizes: "(max-width: 760px) 100vw, 420px" }) + "</div>" : "") +
      '<blockquote class="review-text"' + (cite ? ' cite="' + esc(cite) + '"' : "") + ">" + ctx.t(it.text) + "</blockquote>" +
      (it.excerpt ? '<p class="review-excerpt">일부 발췌</p>' : "") +
      '<footer class="review-foot">' + (meta ? '<p class="review-meta">' + meta + "</p>" : "") + link + "</footer>" +
      "</article>";
  }
  function faqList(ctx, items) {
    return '<div class="faq-list">' + items.map(function (it) {
      return '<details class="faq-item"><summary>' + ctx.t(it.q) + "</summary><p>" + ctx.t(it.a) + "</p></details>";
    }).join("") + "</div>";
  }

  function articleBody(ctx, g, it) {
    var body = arr(it.body).map(function (s) {
      // 소제목이 없으면 h2 를 빼고, 빈 줄로 나뉜 글은 문단을 나눠요
      var paras = String(s.text || "").split(/\n\s*\n/).map(function (t) { return t.trim(); }).filter(Boolean);
      return (s.heading ? '<h2 class="article-h2">' + ctx.t(s.heading) + "</h2>" : "") +
        paras.map(function (t) { return '<p class="article-p">' + ctx.t(t) + "</p>"; }).join("");
    }).join("");
    var related = arr(it.related).map(function (r) {
      var l = ctx.a(r.link, "", ctx.t(r.text));
      return l ? "<li>" + l + "</li>" : "";
    }).join("");
    var published = it.published || it.updated;
    var meta = [published ? '최초 게시일 <time datetime="' + esc(published) + '">' + esc(published) + "</time>" : "",
      it.updated ? '최종 수정일 <time datetime="' + esc(it.updated) + '">' + esc(it.updated) + "</time>" : ""].filter(Boolean).join(" · ");
    return ctx.section("article", null,
      '<article class="article">' +
      '<div class="answer"><p class="mini-label">' + ctx.t(g.answerLabel || "짧은 답") + "</p><p>" + ctx.t(it.summary) + "</p></div>" +
      (meta ? '<p class="article-meta">' + meta + "</p>" : "") +
      (it.image ? '<figure class="article-figure">' + ctx.img(it.image, it.imageAlt || it.title, "article-img", false, { sizes: "(max-width: 760px) 100vw, 760px" }) + "</figure>" : "") +
      body +
      (related ? '<aside class="notes"><h3 class="notes-title">함께 보면 좋은 페이지</h3><ul class="related-list">' + related + "</ul></aside>" : "") +
      '<p class="article-back"><a href="' + esc(ctx.url("guide.html")) + '">← 가이드 목록</a></p>' +
      "</article>");
  }

  // ---------- 검색엔진·AI용 구조화 데이터 (JSON-LD) ----------
  // 페이지마다 하나의 @graph 로 만들어요. 가게(#business)·사이트(#website)의 @id 는 siteUrl 기준으로 고정돼요.
  function ids(ctx) {
    var home = ctx.abs("");
    return { home: home, business: home + "#business", website: home + "#website" };
  }

  // 가게 정보 전체 (홈에만)
  function businessLd(ctx) {
    var B = ctx.B, b = ctx.b, a = B.address || {}, I = ids(ctx);
    var ld = {
      "@type": B.type || "BarOrPub",
      "@id": I.business,
      name: ctx.fill(b.name),
      description: ctx.fill(b.description),
      url: I.home,
    };
    if (b.logo) ld.logo = ctx.abs(b.logo);
    // 가게 사진: 공유 이미지, 첫 화면 사진, 이야기 사진 (실제 매장 사진이 지도·AI 검색에 도움이 돼요)
    var imgs = [b.shareImage, (ctx.S.hero || {}).image, (ctx.S.about || {}).image].filter(Boolean).map(ctx.abs);
    if (imgs.length) ld.image = imgs;
    if (ctx.C.phone) ld.telephone = intlPhone(ctx.C.phone);
    var addr = { "@type": "PostalAddress" };
    if (a.street) addr.streetAddress = a.street;
    if (a.locality) addr.addressLocality = a.locality;
    if (a.region) addr.addressRegion = a.region;
    if (a.postalCode) addr.postalCode = a.postalCode;
    addr.addressCountry = a.country || "KR";
    ld.address = addr;
    var lat = B.geo ? parseFloat(B.geo.lat) : NaN, lng = B.geo ? parseFloat(B.geo.lng) : NaN;
    if (!isNaN(lat) && !isNaN(lng)) ld.geo = { "@type": "GeoCoordinates", latitude: lat, longitude: lng };
    var map = B.hasMap || ctx.C.googleMapLink || ctx.C.naverMapLink;
    if (map) ld.hasMap = map;
    var hours = arr(B.hours).map(function (h) {
      return { "@type": "OpeningHoursSpecification", dayOfWeek: arr(h.days).map(function (d) { return DAY_SCHEMA[d]; }).filter(Boolean), opens: h.opens, closes: h.closes };
    });
    if (hours.length) ld.openingHoursSpecification = hours;
    if (B.priceRange) ld.priceRange = B.priceRange;
    if (arr(B.cuisine).length) ld.servesCuisine = B.cuisine;
    if (ctx.S.pages && ctx.S.pages["menu.html"]) ld.hasMenu = ctx.abs("menu.html");
    // 예약: false = 예약 안 받음, true = 받음, 주소(https://…) = 예약하는 곳
    if (B.acceptsReservations === false || B.acceptsReservations === true) ld.acceptsReservations = B.acceptsReservations;
    else if (/^https?:/i.test(String(B.acceptsReservations || ""))) ld.acceptsReservations = B.acceptsReservations;
    var same = [ctx.links.instagram].concat(arr(B.sameAs)).filter(function (u, i, all) {
      return /^https:\/\//i.test(u || "") && all.indexOf(u) === i;
    });
    if (same.length) ld.sameAs = same;
    return ld;
  }

  // 다른 페이지에서 가게를 가리킬 때 쓰는 짧은 정보 (같은 @id)
  function businessRef(ctx) {
    var I = ids(ctx);
    var ld = { "@type": ctx.B.type || "BarOrPub", "@id": I.business, name: ctx.fill(ctx.b.name), url: I.home };
    if (ctx.b.logo) ld.logo = ctx.abs(ctx.b.logo);
    return ld;
  }

  function websiteLd(ctx) {
    var I = ids(ctx);
    return { "@type": "WebSite", "@id": I.website, url: I.home, name: ctx.fill(ctx.b.name), inLanguage: "ko-KR", publisher: { "@id": I.business } };
  }

  function menuLd(ctx, pageUrl) {
    var m = ctx.S.menu || {};
    return {
      "@type": "Menu",
      "@id": pageUrl + "#menu",
      name: ctx.fill(ctx.b.name) + " 메뉴",
      url: pageUrl,
      inLanguage: "ko-KR",
      provider: { "@id": ids(ctx).business },
      mainEntityOfPage: { "@id": pageUrl + "#webpage" },
      hasMenuSection: arr(m.categories).map(function (c) {
        return {
          "@type": "MenuSection",
          name: ctx.fill(c.name),
          description: c.description ? ctx.fill(c.description) : undefined,
          hasMenuItem: arr(c.items).map(function (it, _, all) {
            var offers = [];
            var p = priceNumber(it.price), bp = priceNumber(it.bottlePrice);
            var labeled = all.some(function (x) { return x.bottlePrice; });
            if (p !== null) offers.push({ "@type": "Offer", price: p, priceCurrency: "KRW", name: labeled ? (m.glassLabel || "잔") : undefined });
            if (bp !== null) offers.push({ "@type": "Offer", price: bp, priceCurrency: "KRW", name: m.bottleLabel || "병" });
            var range = p === null ? priceRange(it.price) : null;
            if (range) offers.push({ "@type": "Offer", priceCurrency: "KRW", priceSpecification: { "@type": "PriceSpecification", minPrice: range[0], maxPrice: range[1], priceCurrency: "KRW" } });
            var desc = it.description || notesFirstLine(it.notes);
            return {
              "@type": "MenuItem",
              name: ctx.fill(it.name),
              description: desc ? ctx.fill(desc) : undefined,
              offers: offers.length === 1 ? offers[0] : (offers.length ? offers : undefined),
            };
          }),
        };
      }),
    };
  }

  function faqQuestions(ctx) {
    return arr((ctx.S.faq || {}).items).map(function (it) {
      return { "@type": "Question", name: ctx.fill(it.q), acceptedAnswer: { "@type": "Answer", text: ctx.fill(it.a) } };
    });
  }

  function articleLd(ctx, it, pageUrl) {
    var I = ids(ctx);
    var ld = {
      "@type": "Article",
      "@id": pageUrl + "#article",
      headline: ctx.fill(it.title),
      description: ctx.fill(it.summary),
      inLanguage: "ko-KR",
      mainEntityOfPage: { "@id": pageUrl + "#webpage" },
      author: { "@id": I.business },
      publisher: { "@id": I.business },
    };
    if (it.image && !/\.svg$/i.test(it.image)) ld.image = ctx.abs(it.image);
    var published = it.published || it.updated;
    if (published) ld.datePublished = published;
    if (it.updated) ld.dateModified = it.updated;
    return ld;
  }

  // 화면에 보이는 이동 경로와 같은 내용
  function crumbsFor(ctx, article) {
    if (!article) return [];
    return [
      { name: "홈", path: "" },
      { name: ((ctx.S.guides || {}).label) || "가이드", path: "guide.html" },
      { name: ctx.fill(article.title), path: "guide-" + article.slug + ".html" },
    ];
  }
  function breadcrumbLd(ctx, crumbs, pageUrl) {
    return {
      "@type": "BreadcrumbList",
      "@id": pageUrl + "#breadcrumb",
      itemListElement: crumbs.map(function (c, i) {
        return { "@type": "ListItem", position: i + 1, name: c.name, item: ctx.abs(c.path) };
      }),
    };
  }

  function graphLd(ctx, info) {
    var I = ids(ctx), url = info.canonical;
    var page = {
      "@type": info.faq ? "FAQPage" : (info.collection ? "CollectionPage" : "WebPage"),
      "@id": url + "#webpage",
      url: url,
      name: info.title,
      description: info.description || undefined,
      inLanguage: "ko-KR",
      isPartOf: { "@id": I.website },
      about: info.article ? undefined : { "@id": I.business },
      dateModified: info.lastmod || undefined,
    };
    var graph = [websiteLd(ctx), info.isHome ? businessLd(ctx) : businessRef(ctx), page];
    if (info.menu) { graph.push(menuLd(ctx, url)); page.mainEntity = { "@id": url + "#menu" }; }
    if (info.faq) page.mainEntity = faqQuestions(ctx);
    if (info.article) {
      graph.push(articleLd(ctx, info.article, url));
      page.mainEntity = { "@id": url + "#article" };
    }
    if (info.crumbs && info.crumbs.length) {
      graph.push(breadcrumbLd(ctx, info.crumbs, url));
      page.breadcrumb = { "@id": url + "#breadcrumb" };
    }
    return { "@context": "https://schema.org", "@graph": graph };
  }

  // ---------- 페이지 조립 ----------
  function findArticle(SITE, slug) {
    var g = SITE.guides || {};
    return arr(g.items).filter(function (it) { return it.slug === slug; })[0] || null;
  }

  function renderParts(SITE, pageKey, opts) {
    opts = opts || {};
    var ctx = createContext(SITE, pageKey, opts);
    var b = ctx.b, pages = SITE.pages || {};
    var article = opts.article ? findArticle(SITE, opts.article) : null;
    var navKey = pageKey;
    var page, path = pageKey, title, description, main = "", ld = [];

    var info = {};
    if (article) {
      var g = SITE.guides || {};
      navKey = "guide.html";
      path = "guide-" + article.slug + ".html";
      title = ctx.fill(article.title) + " | " + ctx.fill(b.name);
      description = ctx.fill(article.summary);
      info.crumbs = crumbsFor(ctx, article);
      info.article = article;
      main += pageHead(ctx, "", article.title, "", info.crumbs);
      main += articleBody(ctx, g, article);
    } else {
      page = pages[pageKey] || { sections: [] };
      title = page.title ? ctx.fill(page.title) + " | " + ctx.fill(b.name) : ctx.fill(b.name) + (b.slogan ? " | " + ctx.fill(b.slogan) : "");
      description = ctx.fill(page.description || b.description || "");
      var keys = arr(page.sections);
      if (keys[0] !== "hero" && page.title) main += pageHead(ctx, "", page.title, page.subtitle);
      keys.forEach(function (key) {
        var data = SITE[key];
        if (!builders[key] || !data || data.show === false) return;
        main += builders[key](ctx, data);
      });
      info.isHome = pageKey === "index.html";
      info.menu = keys.indexOf("menu") >= 0;
      info.faq = keys.indexOf("faq") >= 0 && arr((SITE.faq || {}).items).length > 0 && SITE.faq.show !== false;
      info.collection = keys.indexOf("guides") >= 0;
    }
    info.canonical = ctx.abs(path === "index.html" ? "" : path);
    info.title = title;
    info.description = description;
    info.lastmod = lastmodFor(SITE, article ? "guide.html" : pageKey, article ? article.slug : null);
    ld.push(graphLd(ctx, info));

    var c = SITE.cta;
    if (c && c.show !== false && !(page && page.cta === false)) {
      main += '<section class="cta"><div class="wrap cta-inner"><div>' +
        '<h2 class="cta-title">' + ctx.t(c.title) + "</h2>" +
        (c.text ? '<p class="cta-text">' + ctx.t(c.text) + "</p>" : "") + "</div>" +
        '<div class="button-row">' + ctx.btn(c.primaryButton, "button") + ctx.btn(c.secondaryButton, "button button-light") + "</div></div></section>";
    }

    // 상단 메뉴
    var nav = arr(SITE.topNav).map(function (m) {
      var file = String(m.link || "").split("#")[0].split("?")[0];
      var active = file === navKey && String(m.link || "").indexOf("#") < 0;
      return ctx.a(m.link, "nav-link" + (active ? " active" : ""), ctx.t(m.label), active ? ' aria-current="page"' : "");
    }).join("");
    var logoInner = (b.logo ? ctx.img(b.logo, b.name + " 로고", "logo-img", true) : "") +
      ((!b.logo || b.showName) ? '<span class="logo-text">' + ctx.t(b.name) + "</span>" : "");
    var header = '<div class="wrap header-bar"><a class="logo" href="' + esc(ctx.url("index.html")) + '" aria-label="' + ctx.t(b.name + " 홈") + '">' + logoInner + "</a>" +
      '<button class="nav-toggle" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="site-nav"><span class="nav-toggle-bar" aria-hidden="true"></span><span class="nav-toggle-bar" aria-hidden="true"></span><span class="nav-toggle-bar" aria-hidden="true"></span></button>' +
      '<nav class="nav" id="site-nav" aria-label="주요 메뉴">' + nav + "</nav></div>";

    // 휴대폰 아래 고정 버튼
    var qb = SITE.quickBar, quickbar = "";
    if (qb && qb.show !== false) {
      var made = arr(qb.items).slice(0, 3).map(function (it) {
        return ctx.a(it.link, "quick-link" + (it.main ? " quick-main" : ""), ctx.t(it.label));
      }).filter(Boolean);
      if (made.length) quickbar = '<nav class="quickbar" style="--quick-count:' + made.length + '" aria-label="빠른 연결">' + made.join("") + "</nav>";
    }

    // 맨 아래
    var ft = SITE.footer || {};
    var footer = '<div class="wrap footer-inner">' +
      (b.logo ? ctx.img(b.logo, b.name + " 로고", "footer-logo") : '<p class="footer-brand">' + ctx.t(b.name) + "</p>") +
      (ft.ageNotice ? '<p class="age-notice">' + ctx.t(ft.ageNotice) + "</p>" : "") +
      "<p>" + ctx.t([ft.company, ft.ceo, ft.businessNumber].filter(Boolean).join("  ·  ")) + "</p>" +
      "<p>" + ctx.t([fullAddress(ctx.B), ctx.C.phone].filter(Boolean).join("  ·  ")) + "</p>" +
      // 인스타그램: 계정 이름(@아이디)과 바깥 링크 화살표를 보여서 '계정으로 가는 링크'로 읽히게
      (ctx.links.instagram ? (function () {
        var id = String(ctx.C.instagramId || "").replace(/^@/, "").trim();
        var arrow = '<svg class="footer-sns-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        return '<p class="footer-sns"><span class="footer-sns-label">인스타그램</span>' +
          ctx.a("@instagram", "footer-link footer-sns-link", "@" + esc(id) + arrow,
            ' aria-label="' + esc(ctx.fill(b.name) + " 인스타그램 @" + id + " (새 창)") + '"') + "</p>";
      })() : "") +
      '<p class="footer-copy">' + ctx.t(ft.copyright) + "</p></div>";

    return {
      path: path, title: title, description: description,
      header: header, main: main, footer: footer, quickbar: quickbar,
      jsonld: ld, ctx: ctx, canonical: info.canonical, lastmod: info.lastmod,
    };
  }

  // 탭·검색 결과 아이콘. 구글 검색은 SVG 대신 ICO·PNG 를 읽어서 둘 다 넣어요 (brand.icons)
  function iconLinks(ic) {
    ic = ic || { svg: "images/favicon.svg" };
    return (ic.ico ? '  <link rel="icon" href="' + esc(ic.ico) + '" sizes="48x48">\n' : "") +
      (ic.svg ? '  <link rel="icon" href="' + esc(ic.svg) + '" type="image/svg+xml">\n' : "") +
      (ic.png ? '  <link rel="icon" href="' + esc(ic.png) + '" sizes="192x192" type="image/png">\n' : "") +
      (ic.apple ? '  <link rel="apple-touch-icon" href="' + esc(ic.apple) + '">\n' : "");
  }

  function pageHead(ctx, label, title, subtitle, crumbs) {
    var trail = arr(crumbs).map(function (c, i, all) {
      var last = i === all.length - 1;
      var href = c.path === "" ? ctx.url("index.html") : ctx.url(c.path);
      return "<li>" + (last ? '<span aria-current="page">' + esc(c.name) + "</span>" : '<a href="' + esc(href) + '">' + esc(c.name) + "</a>") + "</li>";
    }).join("");
    return '<section class="page-head"><div class="wrap">' +
      (trail ? '<nav class="breadcrumb" aria-label="이동 경로"><ol>' + trail + "</ol></nav>" : "") +
      (label ? '<p class="eyebrow">' + ctx.t(label) + "</p>" : "") +
      '<h1 class="page-title">' + ctx.t(title) + "</h1>" +
      (subtitle ? '<p class="page-sub">' + ctx.t(subtitle) + "</p>" : "") + "</div></section>";
  }

  // 공개용: 완성된 HTML 문서 한 장
  function renderDocument(SITE, pageKey, opts) {
    opts = opts || {};
    var p = renderParts(SITE, pageKey, { mode: "static", article: opts.article, images: opts.images });
    var ctx = p.ctx, b = ctx.b;
    var canonical = p.canonical;
    // 글꼴 등 미리 연결할 외부 주소 (build.js 가 1-design.css 에서 찾아 넘겨줘요)
    var headLinks = arr(opts.headLinks).map(function (l) {
      return "  <link rel=\"" + esc(l.rel) + "\" href=\"" + esc(l.href) + "\"" + (l.crossorigin ? " crossorigin" : "") + ">\n";
    }).join("");
    var art = opts.article ? findArticle(SITE, opts.article) : null;
    var shareSrc = art && art.image && !/\.svg$/i.test(art.image) ? art.image : b.shareImage;
    var share = shareSrc ? ctx.abs(shareSrc) : "";
    // 사진이 바뀌면 주소 끝 ?v= 값도 바뀌어서, 카톡·SNS가 예전 미리보기 사진을 계속 쓰지 않아요 (build.js 가 계산)
    var shareV = share && opts.ogVersions && opts.ogVersions[shareSrc];
    if (shareV) share += (share.indexOf("?") < 0 ? "?" : "&") + "v=" + shareV;
    var ld = p.jsonld.map(function (o) {
      return '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, "\\u003c") + "</script>";
    }).join("\n  ");
    return "<!DOCTYPE html>\n" +
      '<html lang="ko">\n<head>\n' +
      '  <meta charset="UTF-8">\n' +
      '  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' +
      "  <title>" + esc(p.title) + "</title>\n" +
      '  <meta name="description" content="' + esc(p.description) + '">\n' +
      '  <link rel="canonical" href="' + esc(canonical) + '">\n' +
      // 가이드 글 RSS (build.js 가 rss.xml 을 만들어요)
      (SITE.guides && SITE.guides.show !== false && arr(SITE.guides.items).length
        ? '  <link rel="alternate" type="application/rss+xml" title="' + esc(ctx.fill(b.name) + " 가이드") + '" href="' + esc(ctx.abs("rss.xml")) + '">\n' : "") +
      analyticsTags(SITE.analytics, opts.production) +
      '  <meta property="og:type" content="' + (p.path.indexOf("guide-") === 0 ? "article" : "website") + '">\n' +
      '  <meta property="og:locale" content="ko_KR">\n' +
      '  <meta property="og:site_name" content="' + esc(ctx.fill(b.name)) + '">\n' +
      '  <meta property="og:title" content="' + esc(p.title) + '">\n' +
      '  <meta property="og:description" content="' + esc(p.description) + '">\n' +
      '  <meta property="og:url" content="' + esc(canonical) + '">\n' +
      (share ? '  <meta property="og:image" content="' + esc(share) + '">\n  <meta name="twitter:card" content="summary_large_image">\n' : "") +
      iconLinks(b.icons) +
      headLinks +
      '  <link rel="stylesheet" href="1-design.css">\n' +
      '  <link rel="stylesheet" href="core/layout.css">\n' +
      (ld ? "  " + ld + "\n" : "") +
      '  <script src="core/site.js" defer></script>\n' +
      "</head>\n" +
      '<body class="' + (p.quickbar ? "has-quickbar" : "") + '">\n' +
      '  <a class="skip-link" href="#main">본문 바로가기</a>\n' +
      '  <header class="site-header" id="top">' + p.header + "</header>\n" +
      '  <main id="main">' + p.main + "</main>\n" +
      '  <footer class="site-footer" id="footer">' + p.footer + "</footer>\n" +
      (p.quickbar ? "  " + p.quickbar + "\n" : "") +
      "</body>\n</html>\n";
  }

  // ---------- 방문 분석·검색엔진 인증 (2-content.js 의 analytics) ----------
  // 인증 코드: 값만 넣어도, 받은 <meta … content="…"> 태그를 통째로 붙여도 돼요
  function verifyCode(v) {
    v = String(v || "").trim();
    var m = v.match(/content\s*=\s*["']([^"']+)["']/i);
    if (m) v = m[1].trim();
    return /^[A-Za-z0-9_\-=+\/.:]+$/.test(v) ? v : "";
  }
  // GA4 측정 ID (G-XXXXXXXXXX). 받은 설치 코드를 통째로 붙여도 ID 만 골라요
  function gaId(v) {
    var m = String(v || "").toUpperCase().match(/\bG-[A-Z0-9]{4,}\b/);
    return m ? m[0] : "";
  }
  // 인증 코드는 값이 있으면 항상, GA4 는 enabled: true + 공개 사이트(production)일 때만
  function analyticsTags(A, production) {
    A = A || {};
    var out = "";
    [["google-site-verification", A.googleSiteVerification], ["naver-site-verification", A.naverSiteVerification], ["msvalidate.01", A.bingSiteVerification]]
      .forEach(function (m) { var v = verifyCode(m[1]); if (v) out += '  <meta name="' + m[0] + '" content="' + esc(v) + '">\n'; });
    var ga = gaId(A.googleAnalyticsId);
    if (A.enabled === true && ga && production) {
      out += '  <script async src="https://www.googletagmanager.com/gtag/js?id=' + ga + '"></script>\n' +
        "  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','" + ga + "');</script>\n";
    }
    return out;
  }

  return {
    renderParts: renderParts,
    analytics: { verifyCode: verifyCode, gaId: gaId },
    renderDocument: renderDocument,
    formatHours: formatHours,
    lastmodFor: lastmodFor,
    priceNumber: priceNumber,
    priceRange: priceRange,
    cleanPath: cleanPath,
    esc: esc,
  };
});
