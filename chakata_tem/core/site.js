/* ⚠ 이 파일은 건드리지 않아도 돼요. 휴대폰 메뉴 열고 닫기, 후기 카테고리 필터(reviews.filter: true 일 때)만 해요. */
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
