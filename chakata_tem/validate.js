#!/usr/bin/env node
/* =========================================================
   공개 전 검색 설정 자동 검사 (build.js 다음에 실행돼요)

   사용법 (이 폴더에서):
     node validate.js                개발 모드: 예시 데이터는 '확인 필요'로만 알려줘요
     node validate.js --production   공개 모드: 예시 데이터도 오류로 보고 멈춰요
   Vercel 에서는 자동으로 정해져요.
     · Production(실제 주소) 배포 → 공개 모드
     · Preview(미리보기) 배포     → 미리보기 모드 (예시 데이터 허용)
   오류가 하나라도 있으면 실패로 끝나요. Vercel 에서는 배포가 멈추고 이전 홈페이지가 그대로 유지돼요.

   예시 데이터가 남아 있는데 꼭 지금 공개해야 한다면 (임시로만):
     Vercel > Settings > Environment Variables 에 ALLOW_EXAMPLE_DATA = 1 을 추가하세요.
     예시 데이터만 '확인 필요'로 바뀌고, 나머지 오류는 그대로 배포를 멈춰요.

   ⚠ 이 파일은 건드리지 않아도 돼요.
   ========================================================= */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const engine = require("./core/engine.js");

const ROOT = __dirname;
const OUT = path.join(ROOT, "dist");
const args = process.argv.slice(2);
const env = process.env;

const MODE = args.includes("--production") || env.SITE_MODE === "production" || env.VERCEL_ENV === "production" ||
  (env.VERCEL === "1" && !env.VERCEL_ENV)
  ? "production"
  : env.VERCEL_ENV === "preview" ? "preview" : "development";
const PROD = MODE === "production";
const ALLOW_EXAMPLE = !PROD || env.ALLOW_EXAMPLE_DATA === "1" || args.includes("--allow-example");

const errors = [];
const warns = [];
const passed = {};
const err = (m) => errors.push(m);
const warn = (m) => warns.push(m);
const pass = (group) => { passed[group] = (passed[group] || 0) + 1; };
const exampleIssue = (m) => (ALLOW_EXAMPLE ? warn : err)("[예시 데이터] " + m);

// ---------- 준비 ----------
function loadSite() {
  const code = fs.readFileSync(path.join(ROOT, "2-content.js"), "utf8");
  const box = {};
  vm.createContext(box);
  vm.runInContext(code + "\n;globalThis.__SITE__ = SITE;", box, { filename: "2-content.js" });
  return box.__SITE__;
}
function decode(s) {
  return String(s)
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
}
function attrs(tag) {
  const out = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  const inner = tag.replace(/^<\s*[a-zA-Z0-9-]+/, "").replace(/\/?>$/, "");
  let m;
  while ((m = re.exec(inner))) out[m[1].toLowerCase()] = decode(m[3] ?? m[4] ?? m[5] ?? "");
  return out;
}
function tags(html, name) {
  const re = new RegExp("<" + name + "\\b[^>]*>", "gi");
  return (html.match(re) || []).map(attrs);
}
function textOf(html) {
  return decode(html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " "))
    .replace(/[ \t\r\f\v]+/g, " ");
}
const norm = (s) => String(s || "").replace(/\s+/g, " ").trim();
const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ""));

function parsePage(file) {
  const html = fs.readFileSync(path.join(OUT, file), "utf8");
  const head = (html.match(/<head>([\s\S]*?)<\/head>/i) || [])[1] || "";
  const main = (html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i) || [])[1] || "";
  const metas = tags(head, "meta");
  const links = tags(head, "link");
  const ld = [];
  const ldRe = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = ldRe.exec(html))) ld.push(m[1]);
  const ids = new Set();
  const idRe = /\sid="([^"]+)"/g;
  while ((m = idRe.exec(html))) ids.add(m[1]);
  const h1 = (html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi) || []).map((h) => norm(textOf(h)));
  const crumbNav = (html.match(/<nav class="breadcrumb"[\s\S]*?<\/nav>/i) || [])[0] || "";
  return {
    file, html, head, main,
    title: norm(textOf((head.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || "")),
    titles: (head.match(/<title>/gi) || []).length,
    description: (metas.find((t) => t.name === "description") || {}).content,
    canonicals: links.filter((l) => (l.rel || "").toLowerCase() === "canonical").map((l) => l.href),
    ogUrl: (metas.find((t) => t.property === "og:url") || {}).content,
    ogImage: (metas.find((t) => t.property === "og:image") || {}).content,
    robots: metas.filter((t) => /^(robots|googlebot|bingbot|yeti)$/i.test(t.name || "")).map((t) => t.content || ""),
    stylesheets: links.filter((l) => (l.rel || "").toLowerCase() === "stylesheet").map((l) => l.href),
    ld, ids, h1,
    anchors: tags(html, "a").map((a) => a.href).filter((h) => h != null),
    images: tags(html, "img"),
    text: norm(textOf(main)),
    fullText: norm(textOf(html.replace(/<head>[\s\S]*?<\/head>/i, ""))),
    crumbText: norm(textOf(crumbNav)),
  };
}

// robots.txt 해석 (그룹 + 가장 긴 규칙 우선)
function robotsAllows(txt, ua, urlPath) {
  const groups = [];
  let cur = null, lastWasAgent = false;
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    if (!line) continue;
    const i = line.indexOf(":");
    if (i < 0) continue;
    const key = line.slice(0, i).trim().toLowerCase(), val = line.slice(i + 1).trim();
    if (key === "user-agent") {
      if (!lastWasAgent || !cur) { cur = { agents: [], rules: [] }; groups.push(cur); }
      cur.agents.push(val.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (cur && (key === "allow" || key === "disallow")) cur.rules.push({ allow: key === "allow", path: val });
    }
  }
  const name = ua.toLowerCase();
  let group = groups.filter((g) => g.agents.some((a) => a !== "*" && name.startsWith(a) || name === a));
  if (!group.length) group = groups.filter((g) => g.agents.includes("*"));
  const rules = [].concat(...group.map((g) => g.rules)).filter((r) => r.path !== "");
  let best = null;
  for (const r of rules) {
    const re = new RegExp("^" + r.path.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$"));
    if (re.test(urlPath) && (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow))) best = r;
  }
  return best ? best.allow : true;
}

// ---------- 검사 ----------
if (!fs.existsSync(OUT)) {
  console.error("\n❌ dist 폴더가 없어요. 먼저 node build.js 를 실행해 주세요.\n");
  process.exit(1);
}
const SITE = loadSite();
const base = String(SITE.siteUrl || "").replace(/\/+$/, "");
const host = (() => { try { return new URL(base).host; } catch (e) { return ""; } })();

// 1. 사이트 주소
if (!/^https:\/\/[^/]+$/.test(base)) err("siteUrl 은 https:// 로 시작하는 주소여야 해요. (지금: " + SITE.siteUrl + ")");
else pass("사이트 주소");
if (/example\.(com|org|net)|localhost|127\.0\.0\.1/i.test(base)) exampleIssue("siteUrl 이 예시 주소예요: " + base);

// 2. 페이지 모으기
const pageFiles = fs.readdirSync(OUT).filter((f) => f.endsWith(".html")).sort();
const pages = pageFiles.map(parsePage);
// 공개 주소는 .html 없이 (menu.html → /menu). vercel.json 의 cleanUrls 가 있어야 열려요
const expected = (f) => base + "/" + engine.cleanPath(f);
// 주소 → 실제 파일 (/menu → menu.html, / → index.html)
const fileFor = (pathname) => {
  const f = decodeURIComponent(String(pathname || "").replace(/^\//, ""));
  if (f === "") return "index.html";
  if (!path.extname(f) && fs.existsSync(path.join(OUT, f + ".html"))) return f + ".html";
  return f;
};

let vercel = {};
try { vercel = JSON.parse(fs.readFileSync(path.join(ROOT, "vercel.json"), "utf8")); } catch (e) { err("vercel.json 을 읽지 못했어요: " + e.message); }
const redirectSources = new Set((vercel.redirects || []).map((r) => r.source));

const titles = new Map(), descs = new Map(), canons = new Map();
for (const p of pages) {
  const where = p.file + ": ";
  // 제목·설명
  if (p.titles !== 1 || !p.title) err(where + "<title> 이 하나여야 해요.");
  else { pass("제목·설명"); (titles.get(p.title) || titles.set(p.title, []).get(p.title)).push(p.file); }
  if (!p.description) warn(where + "meta description 이 비어 있어요.");
  else (descs.get(p.description) || descs.set(p.description, []).get(p.description)).push(p.file);

  // canonical / og:url
  const want = expected(p.file);
  if (p.canonicals.length !== 1) err(where + "canonical 이 " + p.canonicals.length + "개예요. 하나여야 해요.");
  else if (p.canonicals[0] !== want) err(where + "canonical 이 " + p.canonicals[0] + " 이에요. " + want + " 이어야 해요.");
  else { pass("canonical"); (canons.get(want) || canons.set(want, []).get(want)).push(p.file); }
  if (p.ogUrl !== want) err(where + "og:url 이 canonical 과 달라요. (" + p.ogUrl + ")");
  else pass("Open Graph");
  if (p.ogImage) {
    if (!p.ogImage.startsWith(base + "/")) err(where + "og:image 가 siteUrl 로 시작하지 않아요: " + p.ogImage);
    else if (!fs.existsSync(path.join(OUT, p.ogImage.slice(base.length + 1).split("?")[0]))) err(where + "og:image 파일이 없어요: " + p.ogImage);
    else pass("Open Graph");
  } else warn(where + "og:image(공유 미리보기 사진)가 없어요.");

  // 검색 차단 표시
  const blocked = p.robots.filter((c) => /noindex|nosnippet|none|max-snippet\s*:\s*0/i.test(c));
  if (blocked.length) err(where + "검색 차단 표시가 있어요: <meta name=robots content=\"" + blocked.join(", ") + "\">");
  else pass("검색 차단 없음");
  if (/data-nosnippet/i.test(p.html)) warn(where + "data-nosnippet 이 있어요. 그 부분은 검색 결과 요약에 안 나와요.");

  // 자바스크립트 없이 읽히는 본문
  if (p.h1.length !== 1) err(where + "<h1> 제목이 " + p.h1.length + "개예요. 하나여야 해요.");
  if (p.text.length < 150) err(where + "자바스크립트 없이 읽을 수 있는 본문이 거의 없어요. (" + p.text.length + "자)");
  else pass("HTML 원문 본문");
  if (/guide\.html\?a=/.test(p.html)) err(where + "미리보기용 주소(guide.html?a=)가 공개용 페이지에 들어 있어요.");

  // 내부 링크
  for (const href of p.anchors) {
    if (/^(tel:|mailto:|sms:|#$)/i.test(href)) continue;
    let u;
    try { u = new URL(href, want); } catch (e) { err(where + "잘못된 링크: " + href); continue; }
    if (u.host !== host) continue; // 바깥 사이트
    if (redirectSources.has(u.pathname)) { err(where + "리디렉션되는 옛 주소로 연결돼요: " + href + " → 새 주소로 바꿔 주세요."); continue; }
    if (/\.html$/i.test(u.pathname)) { err(where + ".html 이 붙은 주소로 연결돼요(한 번 더 넘어가요): " + href); continue; }
    const file = fileFor(u.pathname);
    if (!fs.existsSync(path.join(OUT, file))) { err(where + "깨진 내부 링크: " + href); continue; }
    if (u.hash && u.hash.length > 1) {
      const target = pages.find((x) => x.file === file);
      if (target && !target.ids.has(decodeURIComponent(u.hash.slice(1)))) { err(where + "링크의 #위치가 없어요: " + href); continue; }
    }
    pass("내부 링크");
  }

  // 사진
  for (const im of p.images) {
    const label = where + "사진 " + (im.src || "?");
    if (im.alt == null) err(label + " 에 alt(대체 글)가 없어요.");
    else if (!im.alt.trim()) warn(label + " 의 alt 가 비어 있어요.");
    if (!im.width || !im.height) warn(label + " 에 width·height 가 없어요. (화면 밀림 방지)");
    const isHero = /\bhero-bg\b/.test(im.class || "");
    if (isHero) {
      if (im.loading === "lazy") err(label + ": 첫 화면 사진에 loading=lazy 가 있어요. 늦게 받아져요.");
      if (im.fetchpriority !== "high") warn(label + ": 첫 화면 사진에 fetchpriority=high 가 없어요.");
    } else if (im.loading !== "lazy" && !/logo/.test(im.class || "")) warn(label + ": loading=lazy 가 없어요.");
    const candidates = [im.src].concat((im.srcset || "").split(",").map((x) => x.trim().split(/\s+/)[0])).filter(Boolean);
    for (const c of candidates) {
      if (/^https?:/i.test(c) && !c.startsWith(base)) continue;
      const f = path.join(OUT, c.replace(/^\//, ""));
      if (!fs.existsSync(f)) { err(label + ": 파일이 없어요 (" + c + ")"); continue; }
      const kb = Math.round(fs.statSync(f).size / 1024);
      if (kb > 400) warn(label + ": " + c + " 가 " + kb + "KB 예요. 휴대폰에서 느릴 수 있어요. (400KB 이하 권장)");
    }
    pass("사진");
  }
}
for (const [t, files] of titles) if (files.length > 1) err("같은 <title> 을 쓰는 페이지가 있어요: " + files.join(", ") + " → \"" + t + "\"");
for (const [d, files] of descs) if (files.length > 1) warn("같은 설명(meta description)을 쓰는 페이지: " + files.join(", "));
for (const [c, files] of canons) if (files.length > 1) err("중복 주소: " + files.join(", ") + " 가 모두 " + c + " 를 대표 주소로 써요.");

// 3. 구조화 데이터 (JSON-LD)
const bizId = base + "/#business", siteId = base + "/#website";
const typeOf = (n) => [].concat(n["@type"] || []);
for (const p of pages) {
  const where = p.file + " JSON-LD: ";
  const want = expected(p.file);
  if (!p.ld.length) { err(where + "없어요."); continue; }
  const nodes = [];
  let ok = true;
  for (const raw of p.ld) {
    let data;
    try { data = JSON.parse(raw); } catch (e) { err(where + "JSON 문법 오류 — " + e.message); ok = false; continue; }
    if (!/schema\.org/.test(JSON.stringify(data["@context"] || ""))) err(where + "@context 가 https://schema.org 가 아니에요.");
    for (const n of [].concat(data["@graph"] || data)) nodes.push(n);
  }
  if (!ok) continue;
  const all = JSON.stringify(nodes);
  if (/AggregateRating|aggregateRating/.test(all)) err(where + "자기 가게 별점(AggregateRating)이 들어 있어요. 빼야 해요.");
  if (/"@type":"Review"|"review":/.test(all)) err(where + "자기 가게 후기(Review) 마크업이 들어 있어요. 빼야 해요.");
  if (/example\.(com|org|net)/.test(all)) exampleIssue(where + "예시 도메인(example.com)이 들어 있어요.");

  // @id 연결
  const defined = new Map();
  for (const n of nodes) if (n["@id"] && n["@type"]) defined.set(n["@id"], n);
  const refs = [];
  (function walk(v) {
    if (Array.isArray(v)) return v.forEach(walk);
    if (v && typeof v === "object") {
      if (v["@id"] && Object.keys(v).length === 1) refs.push(v["@id"]);
      Object.values(v).forEach(walk);
    }
  })(nodes);
  for (const r of refs) if (!defined.has(r)) err(where + "@id " + r + " 를 가리키는데 같은 페이지에 그 정보가 없어요.");
  // 이 사이트 주소인데 siteUrl 로 시작하지 않는 주소
  (all.match(/https?:\/\/[^"\s]+/g) || []).forEach((u) => {
    try { if (new URL(u).host === host && !u.startsWith(base)) err(where + "siteUrl 과 다른 형식의 주소: " + u); } catch (e) { /* skip */ }
  });

  const website = defined.get(siteId);
  if (!website || !typeOf(website).includes("WebSite")) err(where + "WebSite(" + siteId + ")가 없어요.");
  else if (website.url !== base + "/") err(where + "WebSite url 이 " + base + "/ 가 아니에요.");
  const biz = defined.get(bizId);
  if (!biz) err(where + "가게 정보(" + bizId + ")가 없어요.");
  else if (!typeOf(biz).includes(SITE.business && SITE.business.type || "BarOrPub")) err(where + "가게 @type 이 " + typeOf(biz).join(",") + " 예요.");
  const webpage = defined.get(want + "#webpage");
  if (!webpage) err(where + "WebPage(" + want + "#webpage)가 없어요.");
  else {
    if (webpage.url !== want) err(where + "WebPage url 이 canonical 과 달라요.");
    if (!webpage.isPartOf || webpage.isPartOf["@id"] !== siteId) err(where + "WebPage 가 WebSite 를 가리키지 않아요.");
    if (webpage.dateModified && !isDate(webpage.dateModified)) err(where + "WebPage dateModified 형식이 이상해요: " + webpage.dateModified);
  }

  // 홈: 가게 정보가 화면과 같은지
  if (p.file === "index.html" && biz) {
    for (const k of ["name", "address", "url", "telephone", "openingHoursSpecification"]) if (!biz[k]) err(where + "가게 정보에 " + k + " 가 없어요.");
    if (biz.name && !p.fullText.includes(biz.name)) err(where + "가게 이름이 화면에 없어요: " + biz.name);
    const street = biz.address && biz.address.streetAddress;
    if (street && !p.fullText.includes(street)) err(where + "주소가 화면 글과 달라요: " + street);
    const digits = (s) => String(s || "").replace(/\D/g, "");
    const local = biz.telephone ? digits(biz.telephone).replace(/^82/, "0") : "";
    if (local && !digits(p.fullText).includes(local)) err(where + "전화번호 " + biz.telephone + " 가 화면에 없어요.");
    for (const h of [].concat(biz.openingHoursSpecification || [])) {
      if (!p.fullText.includes(h.opens) || !p.fullText.includes(h.closes)) err(where + "영업시간 " + h.opens + "–" + h.closes + " 이 화면 글과 달라요.");
    }
    if (!biz.geo) warn(where + "geo(위도·경도)가 비어 있어요. 2-content.js business.geo 에 넣으면 지도 검색에 도움이 돼요.");
    if (!biz.hasMap) warn(where + "hasMap(지도 주소)이 비어 있어요.");
    for (const u of [].concat(biz.sameAs || [])) if (!/^https:\/\//.test(u)) err(where + "sameAs 는 https 주소여야 해요: " + u);
    if (!biz.sameAs || !biz.sameAs.length) warn(where + "sameAs(인스타그램·네이버 플레이스 등)가 비어 있어요.");
    pass("구조화 데이터");
  }
  // 메뉴
  for (const n of nodes.filter((x) => typeOf(x).includes("Menu"))) {
    if (!n.provider || n.provider["@id"] !== bizId) err(where + "Menu 가 가게 @id 를 가리키지 않아요.");
    let items = 0;
    for (const sec of [].concat(n.hasMenuSection || [])) {
      for (const it of [].concat(sec.hasMenuItem || [])) {
        items++;
        if (!p.text.includes(norm(it.name))) err(where + "메뉴 '" + it.name + "' 가 화면에 없어요.");
        const offers = [].concat(it.offers || []);
        for (const o of offers) {
          // 가격 범위 (예: 16,000~22,000원) → priceSpecification 의 최소·최대 가격
          if (o.priceSpecification) {
            const ps = o.priceSpecification;
            if (!(ps.minPrice > 0) || !(ps.maxPrice >= ps.minPrice)) err(where + "메뉴 '" + it.name + "' 가격 범위가 이상해요.");
            if (o.priceCurrency !== "KRW" || ps.priceCurrency !== "KRW") err(where + "메뉴 '" + it.name + "' priceCurrency 가 KRW 가 아니에요.");
            for (const v of [ps.minPrice, ps.maxPrice]) if (typeof v === "number" && !p.text.includes(v.toLocaleString("en-US"))) err(where + "메뉴 '" + it.name + "' 가격 " + v.toLocaleString("en-US") + " 이 화면에 없어요.");
            continue;
          }
          if (typeof o.price !== "number" || !(o.price > 0)) err(where + "메뉴 '" + it.name + "' 가격(price)이 숫자가 아니에요.");
          if (o.priceCurrency !== "KRW") err(where + "메뉴 '" + it.name + "' priceCurrency 가 KRW 가 아니에요.");
          const shown = o.price.toLocaleString("en-US");
          if (!p.text.includes(shown)) err(where + "메뉴 '" + it.name + "' 가격 " + shown + " 이 화면에 없어요.");
        }
      }
    }
    // 화면에는 가격이 있는데 숫자로 못 읽은 메뉴 (구글 시트를 쓰면 시트 쪽은 검사하지 못해요)
    for (const c of (!(SITE.sheet && SITE.sheet.url) && SITE.menu && SITE.menu.categories) || []) {
      for (const it of c.items || []) {
        for (const pr of [it.price, it.bottlePrice]) {
          if (pr && engine.priceNumber(pr) === null && !engine.priceRange(pr)) warn(where + "메뉴 '" + it.name + "' 가격 '" + pr + "' 은 숫자 하나가 아니라서 검색 정보(Offer)에서 뺐어요.");
        }
      }
    }
    if (!items) err(where + "메뉴 항목이 없어요.");
    else pass("구조화 데이터");
  }
  // FAQ
  if (webpage && typeOf(webpage).includes("FAQPage")) {
    const qs = [].concat(webpage.mainEntity || []);
    if (!qs.length) err(where + "FAQPage 에 질문이 없어요.");
    for (const q of qs) {
      if (!p.text.includes(norm(q.name))) err(where + "FAQ 질문이 화면에 없어요: " + q.name);
      if (!q.acceptedAnswer || !p.text.includes(norm(q.acceptedAnswer.text))) err(where + "FAQ 답이 화면과 달라요: " + q.name);
    }
    pass("구조화 데이터");
  }
  // 가이드 글
  for (const a of nodes.filter((x) => typeOf(x).includes("Article"))) {
    if (norm(a.headline) !== (p.h1[0] || "")) err(where + "Article 제목이 화면 h1 과 달라요.");
    if ((a.headline || "").length > 110) warn(where + "Article 제목이 110자를 넘어요.");
    if (!isDate(a.datePublished) || !isDate(a.dateModified)) err(where + "datePublished·dateModified 는 2026-11-24 형식이어야 해요.");
    else {
      if (a.datePublished > a.dateModified) err(where + "최초 게시일이 최종 수정일보다 늦어요.");
      if (!p.text.includes("최초 게시일 " + a.datePublished) || !p.text.includes("최종 수정일 " + a.dateModified)) err(where + "게시일·수정일이 화면 글과 달라요.");
    }
    if (!a.author || a.author["@id"] !== bizId || !a.publisher || a.publisher["@id"] !== bizId) err(where + "Article 의 author·publisher 가 가게 @id 를 가리키지 않아요.");
    pass("구조화 데이터");
  }
  // 이동 경로
  for (const b of nodes.filter((x) => typeOf(x).includes("BreadcrumbList"))) {
    const list = [].concat(b.itemListElement || []);
    list.forEach((li, i) => {
      if (li.position !== i + 1) err(where + "BreadcrumbList 순서 번호가 이상해요.");
      if (!li.item || !li.item.startsWith(base + "/")) err(where + "BreadcrumbList 주소가 siteUrl 로 시작하지 않아요: " + li.item);
      else {
        const f = fileFor("/" + li.item.slice(base.length + 1));
        if (!fs.existsSync(path.join(OUT, f))) err(where + "BreadcrumbList 주소의 페이지가 없어요: " + li.item);
      }
    });
    if (list.length && list[list.length - 1].item !== want) err(where + "BreadcrumbList 마지막 주소가 이 페이지가 아니에요.");
    // 화면의 이동 경로에 같은 이름이 같은 순서로 있어야 해요
    let at = 0;
    for (const li of list) {
      const i = p.crumbText.indexOf(norm(li.name), at);
      if (i < 0) { err(where + "BreadcrumbList '" + li.name + "' 가 화면의 이동 경로와 달라요."); break; }
      at = i + norm(li.name).length;
    }
    pass("구조화 데이터");
  }
  if (/^guide-/.test(p.file) && !nodes.some((x) => typeOf(x).includes("BreadcrumbList"))) err(where + "가이드 글에 BreadcrumbList 가 없어요.");
  if (/^guide-/.test(p.file) && !p.crumbText) err(p.file + ": 화면에 이동 경로가 없어요.");
}

// 4. sitemap.xml
const sitemapFile = path.join(OUT, "sitemap.xml");
const sitemapUrls = [];
if (!fs.existsSync(sitemapFile)) err("sitemap.xml 이 없어요.");
else {
  const xml = fs.readFileSync(sitemapFile, "utf8");
  const entries = xml.match(/<url>[\s\S]*?<\/url>/g) || [];
  const seen = new Set();
  const today = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10); // 한국 날짜
  for (const e of entries) {
    const loc = decode((e.match(/<loc>([\s\S]*?)<\/loc>/) || [])[1] || "");
    const lastmod = (e.match(/<lastmod>([\s\S]*?)<\/lastmod>/) || [])[1];
    sitemapUrls.push(loc);
    if (seen.has(loc)) err("sitemap.xml: 같은 주소가 두 번 있어요: " + loc);
    seen.add(loc);
    if (!loc.startsWith(base + "/")) err("sitemap.xml: siteUrl 로 시작하지 않는 주소: " + loc);
    if (/\.html$/.test(loc)) err("sitemap.xml: .html 없는 주소를 써야 해요: " + loc);
    const page = pages.find((p) => expected(p.file) === loc);
    if (!page) err("sitemap.xml: 실제 페이지가 없는 주소: " + loc);
    if (lastmod) {
      if (!isDate(lastmod)) err("sitemap.xml: lastmod 형식이 이상해요: " + lastmod);
      else if (lastmod > today) err("sitemap.xml: lastmod 가 미래 날짜예요: " + loc + " " + lastmod);
      else if (page) {
        const ld = page.ld.map((x) => { try { return JSON.parse(x); } catch (e) { return {}; } });
        const wp = [].concat(...ld.map((d) => [].concat(d["@graph"] || d))).find((n) => n["@id"] === loc + "#webpage");
        if (wp && wp.dateModified && wp.dateModified !== lastmod) err("sitemap.xml: " + loc + " 의 lastmod 가 페이지의 수정일(" + wp.dateModified + ")과 달라요.");
      }
    } else warn("sitemap.xml: " + loc + " 에 lastmod(실제 수정일)가 없어요.");
    pass("sitemap");
  }
  for (const p of pages) if (!seen.has(expected(p.file))) err("sitemap.xml: 공개 페이지가 빠졌어요: " + expected(p.file));
}

// 4-1. rss.xml (가이드 글 RSS): 글 주소가 실제 페이지와 맞는지
const rssFile = path.join(OUT, "rss.xml");
if (fs.existsSync(rssFile)) {
  const rss = fs.readFileSync(rssFile, "utf8");
  const items = rss.match(/<item>[\s\S]*?<\/item>/g) || [];
  let bad = 0;
  for (const it of items) {
    const link = decode((it.match(/<link>([\s\S]*?)<\/link>/) || [])[1] || "");
    if (!pages.some((p) => expected(p.file) === link)) { err("rss.xml: 실제 페이지가 없는 글 주소: " + link); bad++; }
    if (!/<title>[^<]+<\/title>/.test(it)) { err("rss.xml: 제목이 없는 글이 있어요: " + link); bad++; }
  }
  if (!/<rss version="2\.0"/.test(rss)) err("rss.xml: RSS 2.0 형식이 아니에요.");
  else if (!bad) pass("RSS");
}

// 5. robots.txt
const robotsFile = path.join(OUT, "robots.txt");
if (!fs.existsSync(robotsFile)) err("robots.txt 가 없어요.");
else {
  const txt = fs.readFileSync(robotsFile, "utf8");
  const bots = ["OAI-SearchBot", "Googlebot", "PerplexityBot", "bingbot", "Yeti"];
  const paths = ["/"].concat(pages.map((p) => "/" + engine.cleanPath(p.file)), ["/1-design.css", "/core/layout.css", "/images/logo.svg"]);
  for (const bot of bots) {
    const blocked = paths.filter((pt) => !robotsAllows(txt, bot, pt));
    if (blocked.length) err("robots.txt: " + bot + " 가 막혀 있어요: " + blocked.join(", "));
    else pass("robots.txt");
  }
  const sm = (txt.match(/^\s*Sitemap:\s*(\S+)/im) || [])[1];
  if (sm !== base + "/sitemap.xml") err("robots.txt: Sitemap 주소가 " + base + "/sitemap.xml 이 아니에요. (지금: " + sm + ")");
  else pass("robots.txt");
  if (!robotsAllows(txt, "GPTBot", "/")) warn("robots.txt: GPTBot(학습용)은 막혀 있어요. ChatGPT 검색에는 OAI-SearchBot 이 쓰여서 검색 노출과는 별개예요.");
}

// 6. vercel.json (리디렉션, 검색 차단 헤더)
const redirects = vercel.redirects || [];
if (vercel.cleanUrls !== true) err("vercel.json: \"cleanUrls\": true 가 없어요. .html 없는 주소(/menu 등)가 열리지 않아요.");
const homeRedirect = redirects.find((r) => r.source === "/index.html");
if (!homeRedirect || homeRedirect.destination !== "/" || homeRedirect.permanent !== true) err("vercel.json: /index.html → / 영구 리디렉션(permanent: true)이 없어요.");
else pass("리디렉션");
for (const r of redirects) {
  if (/^https?:/i.test(r.destination)) continue;
  const dest = r.destination.split("#")[0].replace(/^\//, "") || "index.html";
  if (!/[:*(]/.test(dest) && !fs.existsSync(path.join(OUT, dest))) err("vercel.json: 리디렉션 도착 페이지가 없어요: " + r.source + " → " + r.destination);
  if (r.permanent !== true) warn("vercel.json: " + r.source + " 리디렉션이 임시(permanent: false)예요. 주소를 옮긴 거라면 true 로.");
  if (!/[:*(]/.test(r.source) && fs.existsSync(path.join(OUT, r.source.replace(/^\//, ""))) && r.source !== "/index.html") warn("vercel.json: " + r.source + " 파일이 아직 있어요. 리디렉션이 먼저 적용돼요.");
}
for (const h of vercel.headers || []) {
  for (const x of h.headers || []) {
    if (/x-robots-tag/i.test(x.key) && /noindex|nosnippet|none/i.test(x.value)) err("vercel.json: " + h.source + " 에 X-Robots-Tag: " + x.value + " 가 있어요. 검색에서 빠져요.");
  }
}

// 7. 글꼴 (실제로 쓰는 것만 불러오는지)
try {
  const css = fs.readFileSync(path.join(OUT, "1-design.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, ""); // 주석 빼고
  const vars = {};
  css.replace(/--font-(title|heading|body)\s*:\s*([^;]+);/g, (m, k, v) => { vars[k] = v; });
  const firstFamily = (v) => (v.split(",")[0] || "").trim().replace(/['"]/g, "");
  const used = new Set(Object.values(vars).map(firstFamily));
  const loaded = new Set();
  css.replace(/@font-face\s*{[^}]*font-family\s*:\s*['"]?([^;'"]+)/g, (m, f) => { loaded.add(f.trim()); });
  const index = pages.find((p) => p.file === "index.html");
  let externalFontCss = false; // 구글 폰트가 아닌 외부 글꼴 CSS (jsDelivr 등)
  for (const href of (index ? index.stylesheets : [])) {
    const fam = href.match(/[?&]family=([^&:]+)/g);
    if (fam) fam.forEach((f) => loaded.add(decodeURIComponent(f.replace(/^[?&]family=/, "").replace(/\+/g, " "))));
    else if (/^https:\/\//i.test(href)) {
      // 알려진 무료 한글 웹폰트: 주소로 글꼴 이름을 알아봐요
      if (/wanted-?sans/i.test(href)) loaded.add(/variable/i.test(href) ? "Wanted Sans Variable" : "Wanted Sans");
      else if (/pretendard/i.test(href)) loaded.add(/variable/i.test(href) ? "Pretendard Variable" : "Pretendard");
      else externalFontCss = true;
    }
  }
  if (/@import\s+url/.test(css)) warn("1-design.css(공개용)에 @import 가 남아 있어요. 글꼴을 한 단계 늦게 받아요.");
  for (const f of used) if (f && !loaded.has(f) && !/^(sans-serif|serif|system-ui)$/.test(f)) {
    if (externalFontCss) warn("글꼴 '" + f + "' 는 외부 글꼴 CSS 에서 불러온다고 보고 넘어가요. 화면에서 글꼴이 맞게 나오는지 확인해 주세요.");
    else err("글꼴 '" + f + "' 를 쓰는데 불러오지 않아요. 방문자 화면에는 기본 글꼴로 보여요.");
  }
  for (const f of loaded) {
    const inUse = Object.values(vars).some((v) => v.includes(f));
    if (!inUse) warn("글꼴 '" + f + "' 를 불러오는데 쓰지 않아요. 빼면 더 빨라요.");
  }
  if ([...used].every((f) => loaded.has(f))) pass("글꼴");
} catch (e) { warn("글꼴 검사를 하지 못했어요: " + e.message); }

// 8. 예시 데이터 (공개 모드에서는 오류)
const patterns = [
  [/example\.(com|org|net)/, "example.com 주소"],
  [/your_bar_id/, "예시 인스타그램 아이디"],
  [/○○/, "○○ 표시"],
  [/예시/, "'예시' 글자"],
  [/홍길동/, "예시 이름(홍길동)"],
  [/000-00-00000/, "예시 사업자등록번호"],
  [/02-000-0000/, "예시 전화번호"],
];
const found = new Map(); // 같은 글이 여러 페이지에 있으면 한 번만
for (const p of pages) {
  const hay = p.fullText + " " + p.head;
  for (const [re, label] of patterns) {
    const all = hay.match(new RegExp(".{0,20}" + re.source + ".{0,20}", "g")) || [];
    for (const m of all) {
      const key = label + "|" + norm(m);
      if (!found.has(key)) found.set(key, { label, snippet: norm(m), files: [] });
      if (!found.get(key).files.includes(p.file)) found.get(key).files.push(p.file);
    }
  }
}
for (const f of found.values()) {
  exampleIssue(f.label + " — \"" + f.snippet + "\" (" + (f.files.length === pages.length ? "모든 페이지" : f.files.join(", ")) + ")");
}

// 9. 후기 (작성자 허락을 받은 실제 후기만, 형식 확인)
//    후기가 하나도 없는 가게는 오류가 아니에요. (후기 영역이 숨겨지고 외부 리뷰 링크만 나와요)
try {
  const before = errors.length;
  const R = SITE.reviews || {};
  const fromSheet = !!(SITE.sheet && SITE.sheet.url);
  const cats = (Array.isArray(R.categories) ? R.categories : []).map((c) => String(c).trim()).filter(Boolean);
  const items = Array.isArray(R.items) ? R.items : [];
  const C = SITE.contact || {};
  const linkOf = { "@naverReview": C.naverReviewLink, "@googleReview": C.googleReviewLink || C.googleMapLink, "@kakaoReview": C.kakaoReviewLink || C.kakaoMapLink };
  const resolve = (u) => { u = String(u || "").trim(); return u.charAt(0) === "@" ? (linkOf[u] || "") : u; };
  const isReviewDate = (d) => /^\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/.test(String(d || ""));
  const isUrl = (u) => /^https:\/\/[^\s"<>]+$/.test(String(u || ""));

  // (1) 2-content.js 의 후기 데이터 (구글 시트로 관리하면 시트의 [검사만 하기]가 같은 검사를 해요)
  if (!fromSheet) {
    const ids = new Map();
    items.forEach((it, i) => {
      it = it || {};
      const where = "후기 " + (it.id || (i + 1) + "번째") + ": ";
      const visible = it.show !== false;
      const text = String(it.text || "").trim();
      if (it.id) {
        if (!/^[a-z0-9][a-z0-9-]*$/.test(it.id)) err(where + "id 는 영어 소문자·숫자·- 만 쓸 수 있어요.");
        if (ids.has(it.id)) err(where + "id 가 " + ids.get(it.id) + "번째 후기와 같아요. 후기마다 달라야 해요.");
        else ids.set(it.id, i + 1);
      } else if (visible && text) {
        warn(where + "id 가 없어서 review-" + String(i + 1).padStart(3, "0") + " 로 붙였어요. 순서를 바꾸면 주소가 바뀌니 id 를 적어 두세요.");
      }
      if (!visible) return;
      if (!text) { warn(where + "본문(text)이 비어 있어서 공개하지 않았어요."); return; }
      if (/예시|후기 문장|lorem ipsum/i.test(text + " " + (it.title || ""))) exampleIssue(where + "예시 후기가 공개 상태예요. 실제 후기로 바꾸거나 show: false 로 숨겨 주세요.");
      if (it.permissionConfirmed === false) err(where + "게시 권한(permissionConfirmed)이 확인되지 않았어요. 작성자 허락을 받은 뒤 true 로 바꾸거나 show: false 로 숨겨 주세요.");
      else if (it.permissionConfirmed !== true) warn(where + "게시 권한 확인 여부(permissionConfirmed)가 없어요. 작성자 허락을 받았다면 true 로 적어 주세요.");
      const cat = String(it.category || it.info || "").trim();
      if (cat && !cats.includes(cat)) err(where + "카테고리 '" + cat + "' 가 reviews.categories 목록에 없어요.");
      if (it.date && !isReviewDate(String(it.date).trim())) err(where + "작성일 '" + it.date + "' 형식이 달라요. 2026-08 또는 2026-08-15 처럼 적어 주세요.");
      if (it.sourceUrl && !isUrl(resolve(it.sourceUrl))) err(where + "원문 링크(sourceUrl)는 https:// 로 시작하는 주소여야 해요: " + it.sourceUrl);
      if (it.image) {
        const rel = String(it.image).replace(/^\.?\//, "");
        if (!/^https?:/i.test(rel) && !fs.existsSync(path.join(ROOT, rel))) err(where + "사진 파일이 없어요: " + it.image);
        if (!String(it.imageAlt || "").trim()) err(where + "사진 대체 텍스트(imageAlt)가 비어 있어요.");
      }
    });
    for (const l of Array.isArray(R.externalLinks) ? R.externalLinks : []) {
      const u = resolve(l && l.url);
      if (u && !isUrl(u)) err("후기 외부 링크 '" + ((l && (l.label || l.platform)) || "") + "' 주소는 https:// 로 시작해야 해요: " + u);
    }
  }

  // (2) 만들어진 페이지 (시트로 만든 경우도 여기서 확인돼요)
  for (const p of pages) {
    const arts = p.html.match(/<article class="review\b[^>]*>/g) || [];
    if (!arts.length) continue;
    const where = p.file + ": ";
    const seen = new Set();
    for (const t of arts) {
      const a = attrs(t);
      if (!a.id) continue;
      if (seen.has(a.id)) err(where + "후기 id '" + a.id + "' 가 두 번 나와요.");
      seen.add(a.id);
    }
    for (const t of tags(p.html, "time")) {
      if (t.datetime && !isReviewDate(t.datetime) && !isDate(t.datetime)) err(where + "<time datetime=\"" + t.datetime + "\"> 날짜 형식이 달라요.");
    }
    const links = (p.html.match(/<a\b[^>]*class="[^"]*\b(?:review-link|review-external-btn)\b[^"]*"[^>]*>/g) || []).map(attrs);
    for (const a of links) if (!isUrl(a.href)) err(where + "후기 링크 주소 형식이 달라요: " + a.href);
    for (const im of tags(p.html, "img").filter((x) => /\breview-photo-img\b/.test(x.class || ""))) {
      if (!String(im.alt || "").trim()) err(where + "후기 사진에 대체 텍스트(alt)가 없어요: " + im.src);
      const src = String(im.src || "").replace(/^\//, "");
      if (src && !/^https?:/i.test(src) && !fs.existsSync(path.join(OUT, src))) err(where + "후기 사진 파일이 없어요: " + im.src);
    }
  }
  if (errors.length === before) pass("후기");
} catch (e) { warn("후기 검사를 하지 못했어요: " + e.message); }

// 10. 방문 분석(GA4)·검색엔진 인증 (2-content.js 의 analytics)
try {
  const before = errors.length;
  const A = SITE.analytics || {};
  const AN = engine.analytics;
  const rawGa = String(A.googleAnalyticsId || "").trim();
  const ga = AN.gaId(rawGa);
  if (rawGa && !ga) err("analytics.googleAnalyticsId 는 G- 로 시작하는 GA4 측정 ID 여야 해요. (지금: " + rawGa + ")");
  if (A.enabled === true && !rawGa) warn("analytics.enabled 가 true 인데 GA4 측정 ID 가 비어 있어서 방문 분석이 꺼져 있어요.");
  const metas = [
    ["googleSiteVerification", "google-site-verification", "Google Search Console"],
    ["naverSiteVerification", "naver-site-verification", "네이버 서치어드바이저"],
    ["bingSiteVerification", "msvalidate.01", "Bing Webmaster Tools"],
  ];
  const want = [];
  for (const [key, name, label] of metas) {
    const raw = String(A[key] || "").trim();
    if (!raw) continue;
    const code = AN.verifyCode(raw);
    if (!code) { err("analytics." + key + " (" + label + ") 인증 코드 형식이 달라요. content=\"…\" 안의 값만 넣어 주세요."); continue; }
    want.push([name, code, label]);
  }
  const gaOn = A.enabled === true && !!ga;
  for (const p of pages) {
    const m = tags(p.html, "meta");
    for (const [name, code, label] of want) {
      if (!m.some((t) => t.name === name && t.content === code)) err(p.file + ": " + label + " 인증 태그(" + name + ")가 없어요.");
    }
    const hasGa = /googletagmanager\.com\/gtag\/js/.test(p.html);
    if (gaOn && PROD && !hasGa) warn(p.file + ": GA4 코드가 없어요. 공개용으로 만들었는지 확인해 주세요. (node build.js --production)");
    if (hasGa && !PROD) warn(p.file + ": 미리보기·개발용 페이지에 GA4 코드가 들어 있어요. 테스트 방문이 통계에 섞여요.");
    if (hasGa && ga && p.html.indexOf("id=" + ga) < 0) err(p.file + ": GA4 코드의 측정 ID 가 analytics.googleAnalyticsId(" + ga + ")와 달라요.");
  }
  if (errors.length === before && (want.length || gaOn)) pass("방문 분석·검색 인증");
} catch (e) { warn("방문 분석 검사를 하지 못했어요: " + e.message); }

// ---------- 결과 ----------
const modeName = { production: "공개 모드", preview: "미리보기 모드", development: "개발 모드" }[MODE];
console.log("\n🔎 검색 설정 검사 (" + modeName + (PROD && ALLOW_EXAMPLE ? ", 예시 데이터 임시 허용" : "") + ") — 페이지 " + pages.length + "개, siteUrl " + base);
console.log("\n✅ 통과");
for (const [g, n] of Object.entries(passed)) console.log("   · " + g + " " + n + "건");
if (warns.length) {
  console.log("\n⚠ 확인 필요 (" + warns.length + ")");
  for (const w of warns) console.log("   · " + w);
}
if (errors.length) {
  console.log("\n❌ 오류 (" + errors.length + ")");
  for (const e of errors) console.log("   · " + e);
  console.log("\n" + (env.VERCEL ? "배포를 멈췄어요. 지금 공개된 홈페이지는 그대로예요." : "위 오류를 고친 뒤 다시 실행해 주세요.") + "\n");
  process.exit(1);
}
console.log("\n🎉 오류 없음\n");
