/* =========================================================
   구글 시트 → 홈페이지 연결

   ⚠ 이 파일은 건드리지 않아도 돼요.
   관리 시트에서 읽어 온 내용을 2-content.js 의 SITE 위에 덮어써요.
   공개용(build.js)과 미리보기(render.js)가 같이 써요.

   시트의 탭 이름과 첫 줄(제목 줄) 글자가 아래 이름과 같아야 해요.
   ========================================================= */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SiteSheet = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var TABS = ["기본정보", "페이지 문구", "영업시간", "메뉴", "메뉴분류", "주문안내", "가이드", "FAQ", "후기", "이벤트"];
  var DAY = { "월": "Mo", "화": "Tu", "수": "We", "목": "Th", "금": "Fr", "토": "Sa", "일": "Su" };
  var DAY_ORDER = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  var STRENGTH = ["약", "중", "강"];

  // ---------- 작은 도구 ----------
  function str(v) { return v == null ? "" : String(v).replace(/\r\n?/g, "\n").trim(); }
  function pad(n) { n = Number(n); return (n < 10 ? "0" : "") + n; }
  function checked(v) { return /^(TRUE|Y|YES|O|V|✓|✔|예)$/i.test(str(v)); }
  function obj(parent, key) { if (!parent[key] || typeof parent[key] !== "object") parent[key] = {}; return parent[key]; }
  function arr0(v) { return Array.isArray(v) ? v : []; }
  function rowNo(r) { return r && r._row ? r._row + "행" : ""; }

  // 비어 있는 줄(체크박스만 있는 줄 포함)은 빼요
  function rowsOf(data, tab) {
    var list = data[tab];
    if (!Array.isArray(list)) return null;
    return list.filter(function (r) {
      if (!r || typeof r !== "object") return false;
      return Object.keys(r).some(function (k) {
        if (k.charAt(0) === "_") return false;
        var v = str(r[k]);
        return v !== "" && v !== "TRUE" && v !== "FALSE";
      });
    });
  }

  // "19:00", "19:00:00", "19시", "오후 7:00", "7:00 PM" → "19:00"
  function time(v) {
    v = str(v);
    if (!v) return "";
    var pm = /오후|pm/i.test(v), am = /오전|am/i.test(v);
    var m = v.match(/(\d{1,2})\s*(?::|시)\s*(\d{1,2})?/) || v.match(/^(\d{1,2})$/);
    if (!m) return null;
    var h = Number(m[1]), mi = m[2] ? Number(m[2]) : 0;
    if (pm && h < 12) h += 12;
    if (am && h === 12) h = 0;
    if (h === 24) h = 0;
    if (h > 23 || mi > 59) return null;
    return pad(h) + ":" + pad(mi);
  }

  // "2026-11-24", "2026. 11. 24", "2026/11/24", "2026년 11월 24일" → "2026-11-24"
  function date(v) {
    v = str(v);
    if (!v) return "";
    var m = v.match(/^(\d{4})\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})/);
    return m ? m[1] + "-" + pad(m[2]) + "-" + pad(m[3]) : null;
  }

  // "14000" → "14,000원" (글자가 섞여 있으면 그대로)
  function price(v) {
    v = str(v);
    if (/^\d[\d,]*$/.test(v)) return v.replace(/,/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",") + "원";
    return v;
  }

  function image(v) {
    v = str(v);
    if (!v) return "";
    if (/^https?:\/\//i.test(v) || v.indexOf("/") >= 0) return v;
    return "images/" + v;
  }

  function list(v) {
    return str(v).split(/[,，、]/).map(function (t) { return t.trim(); }).filter(Boolean);
  }

  function instagramId(v) {
    v = str(v);
    var m = v.match(/instagram\.com\/([A-Za-z0-9._]+)/i);
    if (m) v = m[1];
    return v.replace(/^@+/, "").replace(/[\/?].*$/, "").trim();
  }

  // 본문: "## 소제목" 줄로 나눠요. 소제목 앞의 글은 소제목 없는 문단이 돼요.
  function guideBody(text) {
    var out = [], cur = null;
    str(text).split("\n").forEach(function (line) {
      var h = line.match(/^\s*(?:#{2,3}\s*|#\s+)(.+)$/);
      if (h) { cur = { heading: h[1].trim(), text: "" }; out.push(cur); return; }
      if (!cur) { cur = { heading: "", text: "" }; out.push(cur); }
      cur.text += (cur.text ? "\n" : "") + line;
    });
    return out.map(function (x) {
      x.text = x.text.replace(/\n{3,}/g, "\n\n").trim();
      return x;
    }).filter(function (x) { return x.heading || x.text; });
  }

  // 관련 링크: 한 줄에 "보여줄 글자 | 주소"
  function related(text) {
    return str(text).split("\n").map(function (line) {
      line = line.trim();
      if (!line) return null;
      var i = line.lastIndexOf("|");
      if (i < 0) return { text: line, link: line };
      return { text: line.slice(0, i).trim(), link: line.slice(i + 1).trim() };
    }).filter(function (r) { return r && r.text && r.link; });
  }

  // ---------- 시트 내용을 SITE 에 덮어쓰기 ----------
  function apply(SITE, data, warn) {
    warn = warn || function () {};
    if (!data || typeof data !== "object") throw new Error("시트에서 받은 내용의 형식이 올바르지 않아요.");
    if (data.error) throw new Error("시트 쪽 오류: " + data.error);

    var stats = { tabs: [] };
    function tab(name) {
      var r = rowsOf(data, name);
      if (r === null) warn("'" + name + "' 탭을 찾지 못해서 이 부분은 2-content.js 내용을 그대로 썼어요. (탭 이름을 확인해 주세요)");
      else stats.tabs.push(name);
      return r;
    }
    var visible = function (r) { return !checked(r["숨기기"]); };

    // 1. 기본정보
    var info = tab("기본정보");
    if (info) {
      var brand = obj(SITE, "brand"), contact = obj(SITE, "contact"), business = obj(SITE, "business");
      var address = obj(business, "address"), hero = obj(SITE, "hero"), loc = obj(SITE, "location"), menu = obj(SITE, "menu");
      var pageDate = function (key, label, v) {
        var d = date(v);
        if (d === null) { warn("기본정보의 '" + label + "'은 2026-11-24 처럼 적어 주세요. (지금: " + v + ")"); return; }
        if (d && SITE.pages && SITE.pages[key]) SITE.pages[key].updated = d;
      };
      var setInfo = function (label, v) {
        loc.info = Array.isArray(loc.info) ? loc.info : [];
        var row = loc.info.filter(function (r) { return r && r.label === label; })[0];
        if (row) row.value = v; else loc.info.push({ label: label, value: v });
      };
      var F = {
        "가게 이름": function (v) { if (v) brand.name = v; else warn("기본정보의 '가게 이름'이 비어 있어서 2-content.js 의 이름을 썼어요."); },
        "한 줄 설명": function (v) { brand.description = v; },
        "첫 화면 소개": function (v) { hero.description = v; },
        "인스타그램 아이디": function (v) { contact.instagramId = instagramId(v); },
        "전화": function (v) { contact.phone = v; },
        "시/도": function (v) { address.region = v; },
        "구/군": function (v) { address.locality = v; },
        "나머지 주소": function (v) { address.street = v; },
        "우편번호": function (v) { address.postalCode = v; },
        "찾아오는 길": function (v) { loc.addressDetail = v; },
        "입구 찾는 법": function (v) { loc.entrance = v; },
        "라스트오더": function (v) { setInfo("라스트오더", v); },
        "주차": function (v) { setInfo("주차", v); },
        "대중교통": function (v) { setInfo("대중교통", v); },
        "반려동물": function (v) { setInfo("반려동물", v); },
        "영업시간 안내": function (v) { setInfo("영업시간 안내", v); },
        // 메뉴 페이지 위 안내 문구 (칸 안에서 줄을 바꾸면 홈페이지에서도 줄이 바뀌어요)
        "메뉴 안내 문구": function (v) { menu.legend = v; },
        "가격대": function (v) { business.priceRange = v; },
        "메뉴 가격 요약": function (v) {
          menu.summary = v;
          // 메뉴 페이지의 검색 결과 설명도 같은 가격으로 맞춰요
          if (v && SITE.pages && SITE.pages["menu.html"]) SITE.pages["menu.html"].description = "{name} 메뉴와 가격. " + v;
        },
        "메뉴 최종 수정일": function (v) {
          var d = date(v);
          if (d === null) warn("기본정보의 '메뉴 최종 수정일'은 2026-11-24 처럼 적어 주세요. (지금: " + v + ")");
          else menu.updated = d;
        },
        // 체크하면 메뉴 페이지에 날짜 글자만 숨겨요. 검색용 날짜(sitemap·구조화 데이터)는 그대로 써요
        "메뉴 최종 수정일 숨기기": function (v) { menu.hideUpdated = checked(v); },
        // sitemap.xml 의 lastmod 로 쓰여요 (빌드한 날짜가 아니라 글을 실제로 고친 날짜)
        "홈 최종 수정일": function (v) { pageDate("index.html", "홈 최종 수정일", v); },
        "후기·FAQ 최종 수정일": function (v) { pageDate("reviews.html", "후기·FAQ 최종 수정일", v); },
        "네이버 지도 링크": function (v) { contact.naverMapLink = v; },
        "카카오맵 링크": function (v) { contact.kakaoMapLink = v; },
        "구글 지도 링크": function (v) { contact.googleMapLink = v; },
        "네이버 리뷰 링크": function (v) { contact.naverReviewLink = v; },
        "구글 리뷰 링크": function (v) { contact.googleReviewLink = v; },
        "카카오 리뷰 링크": function (v) { contact.kakaoReviewLink = v; },
        // 후기 카테고리: 쉼표로 나눠요 (예: 혼술, 데이트, 음악·분위기)
        "후기 카테고리": function (v) {
          var list = v.split(/[,，\n]/).map(function (x) { return str(x); }).filter(Boolean);
          if (list.length) obj(SITE, "reviews").categories = list;
        },
      };
      info.forEach(function (r) {
        var k = str(r["항목"]);
        if (!k) return;
        if (F[k]) F[k](str(r["값"]));
        else warn("기본정보의 '" + k + "' 항목은 홈페이지에서 쓰지 않아요. 항목 이름을 바꾸지 않았는지 확인해 주세요.");
      });
    }

    // 1-1. 페이지 문구 (항목 / 값 / 숨기기). 값을 비우면 2-content.js 문구를 그대로 써요. 탭이 없어도 괜찮아요
    //      '숨기기'에 체크하면 그 글이 안 보여요 (번호 카드의 제목·이름 줄이면 카드가 통째로 안 보여요)
    var homeTab = data["페이지 문구"] ? "페이지 문구" : "홈 문구"; // 예전 탭 이름도 읽어요
    var homeRows = rowsOf(data, homeTab);
    if (homeRows) {
      stats.tabs.push(homeTab);
      stats.home = homeRows.length;
      var setPath = function (path, v) {
        var o = SITE;
        for (var i = 0; i < path.length - 1; i++) o = obj(o, path[i]);
        o[path[path.length - 1]] = v;
      };
      var HOME = {
        "첫 화면 큰 제목": ["hero", "title"],
        "첫 화면 소개": ["hero", "description"],
        "첫 화면 버튼 1": ["hero", "primaryButton", "text"],
        "첫 화면 버튼 2": ["hero", "secondaryButton", "text"],
        "추천 제목": ["audience", "title"],
        "추천 설명": ["audience", "subtitle"],
        "특별한 한 잔 제목": ["signature", "title"],
        "특별한 한 잔 설명": ["signature", "subtitle"],
        "특별한 한 잔 버튼": ["signature", "moreButton", "text"],
        "이유 제목": ["features", "title"],
        "이유 설명": ["features", "subtitle"],
        "좌석 제목": ["space", "title"],
        "좌석 설명": ["space", "subtitle"],
        "좌석 아래 안내": ["space", "note"],
        "이야기 제목": ["about", "title"],
        "이야기 본문": ["about", "story"],
        "후기 제목": ["reviews", "title"],
        "후기 설명": ["reviews", "description"],
        "후기 더 보기 버튼": ["reviewsPreview", "moreText"],
        "자주 묻는 질문 제목": ["faq", "title"],
        "질문 더 보기 버튼": ["faqPreview", "moreText"],
        "오시는 길 제목": ["location", "title"],
        "맨 아래 안내 제목": ["cta", "title"],
        "맨 아래 안내 문구": ["cta", "text"],
        "맨 아래 버튼 1": ["cta", "primaryButton", "text"],
        "맨 아래 버튼 2": ["cta", "secondaryButton", "text"],
        "메뉴 페이지 소개": ["pages", "menu.html", "subtitle"],
        "가이드 페이지 소개": ["pages", "guide.html", "subtitle"],
        "후기 페이지 소개": ["pages", "reviews.html", "subtitle"],
      };
      // 숨기기를 쓸 수 있는 줄 (제목·버튼은 비면 화면이 어색해져서 숨기지 않아요)
      var HIDEABLE = { "첫 화면 소개": 1, "추천 설명": 1, "특별한 한 잔 설명": 1, "이유 설명": 1, "좌석 설명": 1, "좌석 아래 안내": 1,
        "후기 설명": 1, "맨 아래 안내 문구": 1, "메뉴 페이지 소개": 1, "가이드 페이지 소개": 1, "후기 페이지 소개": 1 };
      var dropItems = {};
      // 번호가 붙은 칸 (예: 추천 1 제목). 사진이 있는 칸(이유·좌석)은 사진이 있는 번호까지만 고칠 수 있어요
      var HOME_LISTS = [
        { re: /^추천\s*(\d+)\s*(제목|설명)$/, sec: "audience", keys: { "제목": "who", "설명": "situation" }, canAdd: true },
        { re: /^이유\s*(\d+)\s*(제목|설명)$/, sec: "features", keys: { "제목": "feature", "설명": "benefit" } },
        { re: /^좌석\s*(\d+)\s*(이름|설명)$/, sec: "space", keys: { "이름": "name", "설명": "description" } },
      ];
      homeRows.forEach(function (r) {
        var k = str(r["항목"]), v = str(r["값"]), hide = checked(r["숨기기"]);
        if (!k) return;
        if (HOME[k]) {
          if (hide && HIDEABLE[k]) setPath(HOME[k], "");
          else { if (hide) warn(homeTab + "의 '" + k + "'은 숨길 수 없어서 그대로 보여요."); if (v) setPath(HOME[k], v); }
          return;
        }
        for (var i = 0; i < HOME_LISTS.length; i++) {
          var L = HOME_LISTS[i], m = k.match(L.re);
          if (!m) continue;
          if (hide) {
            var hs = obj(SITE, L.sec), hn = Number(m[1]);
            if (!Array.isArray(hs.items) || hn < 1 || hn > hs.items.length) return;
            if (m[2] === "설명") hs.items[hn - 1][L.keys[m[2]]] = "";
            else (dropItems[L.sec] = dropItems[L.sec] || {})[hn - 1] = true; // 제목·이름 줄을 숨기면 카드째 숨겨요
            return;
          }
          if (!v) return;
          var sec = obj(SITE, L.sec);
          sec.items = Array.isArray(sec.items) ? sec.items : [];
          var n = Number(m[1]);
          if (n < 1) return;
          if (n > sec.items.length) {
            if (!L.canAdd || n > sec.items.length + 1) { warn(homeTab + "의 '" + k + "'은 사진이 있는 칸이 없어서 쓰지 않았어요. 칸을 늘리려면 관리자에게 사진과 함께 알려 주세요."); return; }
            sec.items.push({ icon: "" });
          }
          sec.items[n - 1][L.keys[m[2]]] = v;
          return;
        }
        warn(homeTab + "의 '" + k + "' 항목은 홈페이지에서 쓰지 않아요. 항목 이름을 바꾸지 않았는지 확인해 주세요.");
      });
      Object.keys(dropItems).forEach(function (sec) {
        var s = obj(SITE, sec);
        s.items = arr0(s.items).filter(function (_, idx) { return !dropItems[sec][idx]; });
      });
    }

    // 2. 영업시간 (같은 시간끼리 묶어요. 비운 요일은 휴무)
    var hrs = tab("영업시간");
    if (hrs) {
      var bad = false, byDay = {};
      hrs.forEach(function (r) {
        var label = str(r["요일"]), d = DAY[label.charAt(0)];
        if (!d) { if (label) warn("영업시간의 요일 '" + label + "'을 읽지 못했어요. 월, 화, 수 처럼 적어 주세요."); return; }
        var o = time(r["여는 시간"]), c = time(r["닫는 시간"]);
        if (o === null || c === null) { bad = true; warn("영업시간 '" + label + "'의 시간을 읽지 못했어요. 19:00 처럼 적어 주세요."); return; }
        if (!o && !c) return;
        if (!o || !c) { bad = true; warn("영업시간 '" + label + "'은 여는 시간과 닫는 시간을 모두 적어 주세요. (휴무면 둘 다 비우기)"); return; }
        byDay[d] = { opens: o, closes: c };
      });
      if (bad) {
        warn("영업시간에 틀린 곳이 있어서 2-content.js 의 영업시간을 그대로 썼어요.");
      } else {
        var groups = [];
        DAY_ORDER.forEach(function (d) {
          var t = byDay[d];
          if (!t) return;
          var g = groups.filter(function (x) { return x.opens === t.opens && x.closes === t.closes; })[0];
          if (!g) { g = { days: [], opens: t.opens, closes: t.closes }; groups.push(g); }
          g.days.push(d);
        });
        obj(SITE, "business").hours = groups;
      }
    }

    // 3. 메뉴 + 메뉴분류 + 홈 시그니처
    var menuRows = tab("메뉴");
    var catRows = tab("메뉴분류") || [];
    if (menuRows) {
      var order = [], cats = {}, sig = [], count = 0;
      var addCat = function (name, desc) {
        if (!cats[name]) { cats[name] = { name: name, description: desc || "", items: [] }; order.push(name); }
        return cats[name];
      };
      // 메뉴분류: 묶음(메뉴 위 버튼을 묶는 이름), 묶음 영문, 버튼 글자(비우면 분류 이름)
      catRows.forEach(function (r) {
        var n = str(r["분류"]);
        if (!n) return;
        var c = addCat(n, str(r["설명"]));
        if (str(r["묶음"])) c.group = str(r["묶음"]);
        if (str(r["묶음 영문"])) c.groupEn = str(r["묶음 영문"]);
        if (str(r["버튼 글자"])) c.short = str(r["버튼 글자"]);
        // '따로 보이기'에 체크하면 메뉴 위 버튼 없이 따로 크게 보여요 (주의사항이 긴 메뉴용)
        if (checked(r["따로 보이기"])) c.feature = true;
      });
      menuRows.forEach(function (r) {
        var name = str(r["메뉴 이름"]);
        if (!name) { warn("메뉴 " + rowNo(r) + " 에 '메뉴 이름'이 없어서 뺐어요."); return; }
        // '홈 시그니처'와 '숨기기'를 둘 다 체크하면 메뉴판에는 안 보이고 첫 화면 시그니처에만 나와요
        var onMenu = visible(r), onHome = checked(r["홈 시그니처"]);
        if (!onMenu && !onHome) return;
        var st = str(r["도수"]);
        if (st && STRENGTH.indexOf(st) < 0) { warn("메뉴 '" + name + "'의 도수는 약, 중, 강 중 하나로 적어 주세요. (지금: " + st + ")"); st = ""; }
        var it = {
          name: name,
          description: str(r["설명"]),
          base: str(r["베이스 술"]),
          tags: list(r["맛 태그"]),
          strength: st,
          price: price(r["잔 가격"]),
          bottlePrice: price(r["병 가격"]),
          badge: str(r["배지"]),
          image: image(r["사진"]),
        };
        var sub = str(r["작은 제목"]);
        if (sub) it.sub = sub;
        // 주의사항: 칸 안에서 줄을 바꿔 적어요. "- "는 목록, "* "는 강조 문단, **글자**는 굵게
        var notes = str(r["주의사항"]);
        if (notes) it.notes = notes;
        if (!it.price && !it.bottlePrice) warn("메뉴 '" + name + "'에 가격이 없어요.");
        if (onMenu) { addCat(str(r["분류"]) || "기타", "").items.push(it); count++; }
        if (onHome) sig.push(it);
      });
      var menu = obj(SITE, "menu");
      menu.categories = order.map(function (n) { return cats[n]; }).filter(function (c) { return c.items.length; });
      var signature = obj(SITE, "signature");
      signature.items = sig.map(function (it) {
        return { image: it.image, name: it.name, base: it.base, tags: it.tags, strength: it.strength, price: it.price, description: it.description };
      });
      if (!sig.length) {
        signature.show = false;
        warn("'홈 시그니처'에 체크한 메뉴가 없어서 첫 화면의 시그니처 칸을 숨겼어요.");
      }
      stats.menu = count;
      stats.signature = sig.length;
    }

    // 4. 주문안내 (메뉴 페이지. 2-content.js menu.notes.before 칸 위, 없으면 맨 아래)
    var notes = tab("주문안내");
    if (notes) {
      var m = obj(SITE, "menu");
      m.notes = m.notes || { title: "주문 안내" };
      m.notes.rows = notes.filter(visible).map(function (r) {
        return { label: str(r["항목"]), value: str(r["내용"]) };
      }).filter(function (r) { return r.label && r.value; });
    }

    // 5. 가이드
    var gRows = tab("가이드");
    if (gRows) {
      var slugs = {};
      obj(SITE, "guides").items = gRows.filter(visible).map(function (r) {
        var title = str(r["질문 제목"]);
        var slug = str(r["주소"]).toLowerCase().replace(/\s+/g, "-");
        if (!title) { warn("가이드 " + rowNo(r) + " 에 '질문 제목'이 없어서 뺐어요."); return null; }
        if (!/^[a-z0-9-]+$/.test(slug)) { warn("가이드 '" + title + "'의 주소는 영어 소문자, 숫자, - 만 쓸 수 있어요. 이 글은 빠졌어요. (지금: " + (slug || "비어 있음") + ")"); return null; }
        if (slugs[slug]) { warn("가이드 주소 '" + slug + "'가 두 번 쓰였어요. 두 번째 글은 빠졌어요."); return null; }
        slugs[slug] = true;
        var up = date(r["최종 수정일"]);
        if (up === null) { warn("가이드 '" + title + "'의 최종 수정일은 2026-11-24 처럼 적어 주세요."); up = ""; }
        var pub = date(r["최초 게시일"]);
        if (pub === null) { warn("가이드 '" + title + "'의 최초 게시일은 2026-11-24 처럼 적어 주세요."); pub = ""; }
        if (pub && up && pub > up) warn("가이드 '" + title + "'의 최초 게시일이 최종 수정일보다 늦어요.");
        if (!str(r["짧은 답"])) warn("가이드 '" + title + "'에 '짧은 답'이 없어요. AI가 가장 먼저 읽는 부분이라 꼭 적어 주세요.");
        return {
          slug: slug, title: title, summary: str(r["짧은 답"]), updated: up, published: pub || up,
          image: image(r["사진"]), imageAlt: str(r["사진 설명"]),
          body: guideBody(r["본문"]), related: related(r["관련 링크"]),
        };
      }).filter(Boolean);
      stats.guides = SITE.guides.items.length;
    }

    // 6. FAQ
    var faq = tab("FAQ");
    if (faq) {
      obj(SITE, "faq").items = faq.filter(visible).map(function (r) {
        return { q: str(r["질문"]), a: str(r["답"]) };
      }).filter(function (x) {
        if (x.q && !x.a) warn("FAQ '" + x.q + "'에 답이 없어서 뺐어요.");
        return x.q && x.a;
      });
      stats.faq = SITE.faq.items.length;
    }

    // 7. 후기 (새 칸 이름과 예전 칸 이름을 모두 읽어요: 후기 원문/후기, 작성자/이름, 카테고리/상황, 작성일/날짜)
    var rv = tab("후기");
    if (rv) {
      var R = obj(SITE, "reviews");
      var pick = function (r, names) {
        for (var i = 0; i < names.length; i++) if (str(r[names[i]])) return str(r[names[i]]);
        return "";
      };
      var has = function (r, k) { return Object.prototype.hasOwnProperty.call(r, k); };
      // 작성일: 2026-08, 2026-08-15, 2026. 8. 15 → 2026-08 / 2026-08-15
      var reviewDate = function (v, r) {
        if (!v) return "";
        var m = v.match(/^(\d{4})\s*[-./년]\s*(\d{1,2})\s*(?:[-./월]\s*(\d{1,2})\s*일?)?\s*\.?$/);
        if (!m) { warn("후기 " + rowNo(r) + ": 작성일 '" + v + "'을 읽지 못했어요. 2026-08 처럼 적어 주세요."); return v; }
        return m[1] + "-" + pad(m[2]) + (m[3] ? "-" + pad(m[3]) : "");
      };
      R.items = rv.map(function (r) {
        var pub = has(r, "공개 여부") && str(r["공개 여부"])
          ? /^(공개|TRUE|Y|YES|O|예)$/i.test(str(r["공개 여부"]))
          : !checked(r["숨기기"]);
        return {
          id: pick(r, ["후기 ID"]),
          show: pub,
          featured: checked(r["홈 대표 후기 여부"]),
          category: pick(r, ["카테고리", "상황"]),
          title: pick(r, ["요약 제목", "제목"]),
          text: pick(r, ["후기 원문", "후기"]),
          reviewer: pick(r, ["작성자", "이름"]),
          image: pick(r, ["사진 경로"]),
          imageAlt: pick(r, ["사진 대체 텍스트"]),
          source: pick(r, ["출처"]),
          sourceUrl: pick(r, ["원문 링크"]),
          date: reviewDate(pick(r, ["작성일", "날짜"]), r),
          excerpt: checked(r["발췌 여부"]),
          // 예전 시트(칸이 없음)는 확인 전으로 보지 않아요. 칸이 있으면 체크해야 공개돼요.
          permissionConfirmed: has(r, "게시 권한 확인 여부") ? checked(r["게시 권한 확인 여부"]) : undefined,
        };
      }).filter(function (x) { return x.text; });
      R.items.forEach(function (x, i) {
        if (x.show && x.permissionConfirmed === false) warn("후기 '" + (x.title || x.text.slice(0, 12)) + "'은 게시 권한 확인 칸에 체크하지 않아서 숨겼어요.");
      });
      stats.reviews = R.items.filter(function (x) { return x.show && x.permissionConfirmed !== false; }).length;
    }

    // 8. 이벤트
    var ev = tab("이벤트");
    if (ev) {
      obj(SITE, "events").items = ev.filter(visible).map(function (r) {
        return { date: str(r["날짜"]), title: str(r["제목"]), description: str(r["설명"]) };
      }).filter(function (x) { return x.title; });
      SITE.events.show = SITE.events.items.length > 0;
      stats.events = SITE.events.items.length;
    }

    return stats;
  }

  // 결과 한 줄 요약
  function summary(st) {
    var parts = [];
    if (st.home != null) parts.push("페이지 문구 " + st.home + "줄");
    if (st.menu != null) parts.push("메뉴 " + st.menu + "개");
    if (st.guides != null) parts.push("가이드 " + st.guides + "편");
    if (st.faq != null) parts.push("FAQ " + st.faq + "개");
    if (st.reviews != null) parts.push("후기 " + st.reviews + "개");
    if (st.events != null) parts.push("이벤트 " + st.events + "개");
    return parts.join(", ");
  }

  return { apply: apply, summary: summary, TABS: TABS, _test: { time: time, date: date, price: price, guideBody: guideBody, related: related, instagramId: instagramId } };
});
