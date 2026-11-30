/* ⚠ 이 파일은 건드리지 않아도 돼요. 휴대폰 메뉴 열고 닫기, 후기 카테고리 필터(reviews.filter: true 일 때), 메뉴 페이지 '맨 위로' 버튼만 해요. */
document.addEventListener("click", function (e) {
  var t = e.target.closest ? e.target.closest(".nav-toggle, .nav a") : null;
  if (!t) return;
  var header = document.getElementById("top");
  if (!header) return;
  if (t.classList.contains("nav-toggle")) {
    var open = header.classList.toggle("open");
    t.setAttribute("aria-expanded", open ? "true" : "false");
    t.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  } else {
    header.classList.remove("open");
  }
});

/* 후기 카테고리 필터 (후기·FAQ 페이지)
   자바스크립트가 켜져 있을 때만 버튼이 보여요. 꺼져 있어도 모든 후기는 그대로 보여요. */
(function () {
  function setup() {
    var box = document.querySelector(".review-filter");
    if (!box || box.getAttribute("data-ready")) return;
    box.setAttribute("data-ready", "1");
    box.hidden = false;
    box.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".review-filter-btn") : null;
      if (!btn) return;
      var f = btn.getAttribute("data-filter") || "";
      Array.prototype.forEach.call(box.querySelectorAll(".review-filter-btn"), function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      Array.prototype.forEach.call(document.querySelectorAll(".review-grid-all .review"), function (c) {
        c.hidden = !!f && c.getAttribute("data-category") !== f;
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
  else setup();
})();

/* 메뉴 페이지 '맨 위로' 버튼
   메뉴 분류 버튼이 화면 위로 지나가면 나타나고, 누르면 그 버튼 자리로 부드럽게 올라가요. */
(function () {
  function setup() {
    var btn = document.querySelector(".to-top[data-to-top]");
    if (!btn || btn.getAttribute("data-ready")) return;
    var target = document.getElementById(btn.getAttribute("data-to-top"));
    if (!target) return;
    btn.setAttribute("data-ready", "1");
    btn.hidden = false;
    var header = document.getElementById("top");
    var ticking = false;
    function update() {
      ticking = false;
      var top = header ? header.getBoundingClientRect().bottom : 0;
      var show = target.getBoundingClientRect().bottom < top;
      btn.classList.toggle("is-visible", show);
      btn.tabIndex = show ? 0 : -1;
      btn.setAttribute("aria-hidden", show ? "false" : "true");
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
    btn.addEventListener("click", function () {
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      try { target.focus({ preventScroll: true }); } catch (e) { /* 오래된 브라우저는 그냥 넘어가요 */ }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
  else setup();
})();
