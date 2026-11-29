/**
 * =========================================================
 * 바 홈페이지 관리 시트 — Apps Script
 *
 * 이 코드를 관리 시트의 [확장 프로그램] > [Apps Script] 에 통째로 붙여넣으세요.
 * 설치 방법은 같은 폴더의 설치방법.txt 를 보세요.
 *
 * 하는 일
 *  1. 홈페이지가 이 시트 내용을 읽어 갈 수 있게 해요. (웹 앱 주소)
 *  2. 시트 상단에 [홈페이지] 메뉴를 만들어요.
 *     · 홈페이지에 반영하기: 내용을 검사한 뒤, 문제가 없으면 홈페이지를 새로 만들어요.
 *     · 검사만 하기: 반영하지 않고 틀린 곳만 알려줘요.
 *     · 배포 주소 설정: Vercel 의 Deploy Hook 주소를 저장해요. (시트에는 보이지 않게 저장돼요)
 *
 * ⚠ 이 코드는 고치지 않아도 돼요.
 * =========================================================
 */

// 홈페이지로 보내는 탭 (이 밖의 탭은 공개되지 않아요)
var TABS = ["기본정보", "페이지 문구", "영업시간", "메뉴", "메뉴분류", "주문안내", "가이드", "FAQ", "후기", "이벤트"];

// 탭마다 꼭 있어야 하는 제목 줄
var HEADERS = {
  "기본정보": ["항목", "값"],
  "페이지 문구": ["항목", "값"],
  "영업시간": ["요일", "여는 시간", "닫는 시간"],
  "메뉴": ["분류", "메뉴 이름", "설명", "베이스 술", "맛 태그", "도수", "잔 가격", "병 가격", "배지", "사진", "홈 시그니처", "숨기기"],
  "메뉴분류": ["분류", "설명"],
  "주문안내": ["항목", "내용", "숨기기"],
  "가이드": ["주소", "질문 제목", "짧은 답", "본문", "관련 링크", "최종 수정일", "숨기기"],
  "FAQ": ["질문", "답", "숨기기"],
  "후기": ["후기 원문"],  // 나머지 칸은 [홈페이지] > [후기 탭 정리하기]로 추가해요
  "이벤트": ["날짜", "제목", "설명", "숨기기"]
};

// 예전 제목도 같은 칸으로 읽어요 (새 이름: 예전 이름)
var HEADER_ALIASES = { "후기 원문": "후기", "작성자": "이름", "카테고리": "상황", "작성일": "날짜" };

// 후기 탭의 전체 칸 (없는 칸만 오른쪽 끝에 추가해요. 기존 칸과 내용은 지우지 않아요)
var REVIEW_HEADERS = ["후기 ID", "공개 여부", "홈 대표 후기 여부", "카테고리", "요약 제목", "후기 원문", "작성자",
  "사진 경로", "사진 대체 텍스트", "출처", "원문 링크", "작성일", "발췌 여부", "게시 권한 확인 여부"];
// 기본정보에 '후기 카테고리'가 없을 때 쓰는 목록 (가게마다 기본정보에서 바꿔요)
var DEFAULT_REVIEW_CATEGORIES = ["혼술", "데이트", "친구와 함께", "음악·분위기", "메뉴·칵테일", "공간·서비스"];
// 출처 드롭다운 (목록에 없는 출처도 적을 수 있어요)
var REVIEW_SOURCES = ["네이버 방문자 리뷰", "네이버 블로그", "Google 지도 리뷰", "카카오맵 리뷰", "인스타그램", "매장에서 받은 후기"];

// ---------- 시트 상단 메뉴 ----------
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("홈페이지")
    .addItem("홈페이지에 반영하기", "publishSite")
    .addItem("검사만 하기", "checkOnly")
    .addSeparator()
    .addItem("후기 탭 정리하기 (새 칸·드롭다운)", "setupReviewTab")
    .addItem("배포 주소 설정", "setDeployHook")
    .addToUi();
}

// ---------- 홈페이지가 읽어 가는 주소 (웹 앱) ----------
function doGet() {
  var out;
  try {
    out = readAll();
  } catch (e) {
    out = { error: String((e && e.message) || e) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function getBook() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss) return ss;
  var id = PropertiesService.getScriptProperties().getProperty("SHEET_ID");
  if (!id) throw new Error("시트를 찾지 못했어요. 시트에서 [홈페이지] > [검사만 하기]를 한 번 눌러 주세요.");
  return SpreadsheetApp.openById(id);
}

function rememberBook() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss) PropertiesService.getScriptProperties().setProperty("SHEET_ID", ss.getId());
}

// 탭 하나 읽기: 첫 줄은 제목, 그 아래 줄은 { 제목: 값 } 으로
function readTab(sheet) {
  var range = sheet.getDataRange();
  var raw = range.getValues();
  var shown = range.getDisplayValues();
  if (!shown.length) return { head: [], rows: [] };
  var head = shown[0].map(function (h) { return String(h).trim(); });
  var rows = [];
  for (var i = 1; i < shown.length; i++) {
    var row = { _row: i + 1 }, filled = false;
    for (var j = 0; j < head.length; j++) {
      if (!head[j]) continue;
      var v = typeof raw[i][j] === "boolean" ? (raw[i][j] ? "TRUE" : "FALSE") : String(shown[i][j]);
      row[head[j]] = v;
      if (v !== "" && v !== "TRUE" && v !== "FALSE") filled = true;
    }
    if (filled) rows.push(row);
  }
  return { head: head, rows: rows };
}

function readAll() {
  var ss = getBook();
  var out = { _meta: { name: ss.getName(), readAt: new Date().toISOString() } };
  TABS.forEach(function (name) {
    var sh = ss.getSheetByName(name);
    if (sh) out[name] = readTab(sh).rows;
  });
  return out;
}

// ---------- 검사 ----------
function trim(v) { return v == null ? "" : String(v).trim(); }
function isChecked(v) { return trim(v).toUpperCase() === "TRUE"; }
function isTime(v) { return /^(오전|오후)?\s*\d{1,2}\s*(:|시)\s*(\d{1,2})?(:\d{2})?\s*(분|AM|PM)?$/i.test(trim(v)); }
function isDate(v) { return /^\d{4}\s*[-./년]\s*\d{1,2}\s*[-./월]\s*\d{1,2}\s*일?$/.test(trim(v)); }

function findProblems() {
  var ss = getBook();
  var errors = [], warnings = [];
  var tabs = {};

  TABS.forEach(function (name) {
    var sh = ss.getSheetByName(name);
    if (!sh) { errors.push("'" + name + "' 탭이 없어요. 탭 이름을 바꾸지 않았는지 확인해 주세요."); return; }
    var t = readTab(sh);
    var missing = HEADERS[name].filter(function (h) {
      return t.head.indexOf(h) < 0 && !(HEADER_ALIASES[h] && t.head.indexOf(HEADER_ALIASES[h]) >= 0);
    });
    if (missing.length) errors.push("'" + name + "' 탭 첫 줄에 [" + missing.join(", ") + "] 제목이 없어요. 제목 줄을 바꾸지 않았는지 확인해 주세요.");
    tabs[name] = t.rows;
  });

  // 기본정보
  var info = {};
  (tabs["기본정보"] || []).forEach(function (r) { if (trim(r["항목"])) info[trim(r["항목"])] = trim(r["값"]); });
  if (tabs["기본정보"]) {
    if (!info["가게 이름"]) errors.push("기본정보: '가게 이름'이 비어 있어요.");
    var ig = info["인스타그램 아이디"] || "";
    if (!ig || ig === "your_bar_id") warnings.push("기본정보: 인스타그램 아이디가 아직 예시 값이에요. 인스타그램 버튼이 실제 계정으로 연결되지 않아요.");
    ["메뉴 최종 수정일", "홈 최종 수정일", "후기·FAQ 최종 수정일"].forEach(function (k) {
      if (info[k] && !isDate(info[k])) errors.push("기본정보: '" + k + "'은 2026-11-24 처럼 적어 주세요.");
    });
    var samples = Object.keys(info).filter(function (k) { return info[k].indexOf("○○") >= 0; });
    if (samples.length) warnings.push("기본정보: [" + samples.join(", ") + "]에 아직 ○○ 같은 예시 글자가 있어요.");
  }

  // 영업시간
  (tabs["영업시간"] || []).forEach(function (r) {
    var day = trim(r["요일"]), o = trim(r["여는 시간"]), c = trim(r["닫는 시간"]);
    if (!day) return;
    if ("월화수목금토일".indexOf(day.charAt(0)) < 0) errors.push("영업시간 " + r._row + "행: 요일은 월, 화, 수 처럼 적어 주세요.");
    if ((o && !c) || (!o && c)) errors.push("영업시간 '" + day + "': 여는 시간과 닫는 시간을 모두 적어 주세요. (휴무면 둘 다 비우기)");
    if ((o && !isTime(o)) || (c && !isTime(c))) errors.push("영업시간 '" + day + "': 시간은 19:00 처럼 적어 주세요.");
  });

  // 메뉴
  var sig = 0;
  (tabs["메뉴"] || []).forEach(function (r) {
    var name = trim(r["메뉴 이름"]);
    if (!name) { errors.push("메뉴 " + r._row + "행: '메뉴 이름'이 비어 있어요."); return; }
    if (isChecked(r["홈 시그니처"])) sig++;  // 숨긴 메뉴도 시그니처로는 나와요
    if (isChecked(r["숨기기"])) return;
    var st = trim(r["도수"]);
    if (st && ["약", "중", "강"].indexOf(st) < 0) errors.push("메뉴 '" + name + "': 도수는 약, 중, 강 중 하나만 써요.");
    if (!trim(r["잔 가격"]) && !trim(r["병 가격"])) warnings.push("메뉴 '" + name + "': 가격이 비어 있어요.");
    if (!trim(r["분류"])) warnings.push("메뉴 '" + name + "': 분류가 비어 있어서 '기타'로 들어가요.");
  });
  if (tabs["메뉴"] && !sig) warnings.push("메뉴: '홈 시그니처'에 체크한 메뉴가 없어서 첫 화면의 시그니처 칸이 숨겨져요.");

  // 주문안내
  (tabs["주문안내"] || []).forEach(function (r) {
    if (!isChecked(r["숨기기"]) && (!trim(r["항목"]) || !trim(r["내용"]))) warnings.push("주문안내 " + r._row + "행: 항목과 내용을 모두 적어야 보여요.");
  });

  // 가이드
  var slugs = {};
  (tabs["가이드"] || []).forEach(function (r) {
    if (isChecked(r["숨기기"])) return;
    var title = trim(r["질문 제목"]), slug = trim(r["주소"]);
    var label = title ? "'" + title + "'" : r._row + "행";
    if (!title) errors.push("가이드 " + label + ": '질문 제목'이 비어 있어요.");
    if (!/^[a-z0-9-]+$/.test(slug)) errors.push("가이드 " + label + ": 주소는 영어 소문자, 숫자, - 만 써요. (예: how-to-order)");
    else if (slugs[slug]) errors.push("가이드 " + label + ": 주소 '" + slug + "'가 다른 글과 같아요.");
    slugs[slug] = true;
    if (!trim(r["짧은 답"])) warnings.push("가이드 " + label + ": '짧은 답'이 비어 있어요. AI가 가장 먼저 읽는 부분이에요.");
    if (trim(r["사진"]) && !trim(r["사진 설명"])) warnings.push("가이드 " + label + ": 사진을 넣었으면 '사진 설명'(무엇이 찍혔는지 한 문장)도 적어 주세요.");
    if (trim(r["최종 수정일"]) && !isDate(r["최종 수정일"])) errors.push("가이드 " + label + ": 최종 수정일은 2026-11-24 처럼 적어 주세요.");
    if (trim(r["최초 게시일"]) && !isDate(r["최초 게시일"])) errors.push("가이드 " + label + ": 최초 게시일은 2026-11-24 처럼 적어 주세요.");
    trim(r["관련 링크"]).split("\n").forEach(function (line) {
      if (trim(line) && line.indexOf("|") < 0) warnings.push("가이드 " + label + ": 관련 링크는 '보여줄 글자 | 주소' 처럼 적어요.");
    });
  });

  // FAQ
  (tabs["FAQ"] || []).forEach(function (r) {
    if (isChecked(r["숨기기"])) return;
    if (!trim(r["질문"]) || !trim(r["답"])) errors.push("FAQ " + r._row + "행: 질문과 답을 모두 적어 주세요.");
  });

  // 후기
  var cats = reviewCategories(info);
  var seenId = {}, sampleReviews = 0;
  (tabs["후기"] || []).forEach(function (r) {
    var where = "후기 " + r._row + "행: ";
    var text = trim(r["후기 원문"] || r["후기"]);
    var hasPub = r.hasOwnProperty("공개 여부") && trim(r["공개 여부"]) !== "";
    var pub = hasPub ? /^(공개|TRUE|예)$/i.test(trim(r["공개 여부"])) : !isChecked(r["숨기기"]);
    var id = trim(r["후기 ID"]);
    if (id) {
      if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) errors.push(where + "후기 ID는 영어 소문자·숫자·- 만 쓸 수 있어요. (" + id + ")");
      if (seenId[id]) errors.push(where + "후기 ID '" + id + "'가 " + seenId[id] + "행과 같아요. 하나만 쓸 수 있어요.");
      else seenId[id] = r._row;
    }
    if (!pub) return;
    if (!text) { warnings.push(where + "후기 원문이 비어 있어서 홈페이지에 보이지 않아요."); return; }
    if (text.indexOf("예시 후기") === 0) sampleReviews++;
    var cat = trim(r["카테고리"] || r["상황"]);
    if (cat && cats.indexOf(cat) < 0) errors.push(where + "카테고리 '" + cat + "'가 목록에 없어요. 드롭다운에서 고르거나 기본정보의 '후기 카테고리'에 추가해 주세요.");
    var d = trim(r["작성일"] || r["날짜"]);
    if (d && !/^\d{4}\s*[-./년]\s*\d{1,2}(\s*[-./월]\s*\d{1,2}\s*일?)?\s*\.?$/.test(d)) errors.push(where + "작성일은 2026-08 또는 2026-08-15 처럼 적어 주세요. (지금: " + d + ")");
    var u = trim(r["원문 링크"]);
    if (u && !/^https:\/\/\S+$/.test(u)) errors.push(where + "원문 링크는 https:// 로 시작하는 주소여야 해요.");
    if (trim(r["사진 경로"]) && !trim(r["사진 대체 텍스트"])) errors.push(where + "사진을 넣었으면 '사진 대체 텍스트'(사진 설명)도 적어 주세요.");
    if (r.hasOwnProperty("게시 권한 확인 여부") && !isChecked(r["게시 권한 확인 여부"])) {
      errors.push(where + "'게시 권한 확인 여부'에 체크하지 않았어요. 작성자에게 허락을 받은 뒤 체크하거나, 공개 여부를 '비공개'로 바꿔 주세요.");
    }
  });
  if (sampleReviews) warnings.push("후기: 예시 후기 " + sampleReviews + "개가 아직 공개 상태예요. 실제 후기로 바꾸거나 비공개로 바꿔 주세요.");

  // 이벤트
  (tabs["이벤트"] || []).forEach(function (r) {
    if (!isChecked(r["숨기기"]) && !trim(r["제목"])) warnings.push("이벤트 " + r._row + "행: 제목이 없어서 보이지 않아요.");
  });

  return { errors: errors, warnings: unique(warnings) };
}

function unique(list) {
  var seen = {};
  return list.filter(function (x) { if (seen[x]) return false; seen[x] = true; return true; });
}

function listText(items) {
  var max = 15;
  var lines = items.slice(0, max).map(function (x) { return "· " + x; });
  if (items.length > max) lines.push("· 그 밖에 " + (items.length - max) + "개 더");
  return lines.join("\n");
}

// ---------- 메뉴 동작 ----------
function checkOnly() {
  rememberBook();
  var ui = SpreadsheetApp.getUi();
  var r = findProblems();
  if (!r.errors.length && !r.warnings.length) {
    ui.alert("검사 결과", "고칠 곳이 없어요. [홈페이지에 반영하기]를 눌러도 돼요.", ui.ButtonSet.OK);
    return;
  }
  var msg = "";
  if (r.errors.length) msg += "꼭 고쳐야 반영돼요\n" + listText(r.errors) + "\n\n";
  if (r.warnings.length) msg += "확인해 주세요 (반영은 돼요)\n" + listText(r.warnings);
  ui.alert("검사 결과", msg.trim(), ui.ButtonSet.OK);
}

function publishSite() {
  rememberBook();
  var ui = SpreadsheetApp.getUi();
  var hook = PropertiesService.getScriptProperties().getProperty("DEPLOY_HOOK");
  if (!hook) {
    ui.alert("배포 주소가 없어요", "먼저 [홈페이지] > [배포 주소 설정]에서 Vercel 의 Deploy Hook 주소를 넣어 주세요.", ui.ButtonSet.OK);
    return;
  }
  SpreadsheetApp.flush();
  var r = findProblems();
  if (r.errors.length) {
    ui.alert("반영하지 않았어요", "아래를 고친 뒤 다시 눌러 주세요.\n\n" + listText(r.errors), ui.ButtonSet.OK);
    return;
  }
  if (r.warnings.length) {
    var answer = ui.alert("확인해 주세요", listText(r.warnings) + "\n\n그래도 홈페이지에 반영할까요?", ui.ButtonSet.YES_NO);
    if (answer !== ui.Button.YES) return;
  }
  var res;
  try {
    res = UrlFetchApp.fetch(hook, { method: "post", muteHttpExceptions: true });
  } catch (e) {
    ui.alert("반영 신호를 보내지 못했어요", "배포 주소가 맞는지 확인해 주세요.\n" + e, ui.ButtonSet.OK);
    return;
  }
  var code = res.getResponseCode();
  if (code >= 200 && code < 300) {
    PropertiesService.getScriptProperties().setProperty("LAST_PUBLISH", new Date().toISOString());
    ui.alert("반영을 시작했어요",
      "1~2분 뒤 홈페이지를 새로고침해 보세요.\n" +
      "바뀌지 않으면 Vercel 의 Deployments 화면에서 실패 이유를 볼 수 있어요. 실패해도 이전 홈페이지는 그대로예요.",
      ui.ButtonSet.OK);
  } else {
    ui.alert("반영 신호를 보내지 못했어요", "응답 코드 " + code + "\n[배포 주소 설정]의 주소가 맞는지 확인해 주세요.", ui.ButtonSet.OK);
  }
}

function setDeployHook() {
  rememberBook();
  var ui = SpreadsheetApp.getUi();
  var props = PropertiesService.getScriptProperties();
  var now = props.getProperty("DEPLOY_HOOK");
  var res = ui.prompt("배포 주소 설정",
    "Vercel > 프로젝트 > Settings > Git > Deploy Hooks 에서 만든 주소를 붙여넣으세요.\n" +
    (now ? "지금 저장된 주소: " + now.slice(0, 45) + "…\n" : "") +
    "(이 주소는 시트에 보이지 않게 저장돼요. 다른 사람에게 알려주지 마세요.)",
    ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return;
  var url = trim(res.getResponseText());
  if (!/^https:\/\//.test(url)) {
    ui.alert("https:// 로 시작하는 주소를 넣어 주세요.");
    return;
  }
  props.setProperty("DEPLOY_HOOK", url);
  ui.alert("저장했어요. 이제 [홈페이지에 반영하기]를 쓸 수 있어요.");
}

// ---------- 후기 ----------
// 후기 카테고리: 기본정보의 '후기 카테고리'(쉼표로 나눔), 없으면 기본 목록
function reviewCategories(info) {
  if (!info) {
    info = {};
    var sh = getBook().getSheetByName("기본정보");
    if (sh) readTab(sh).rows.forEach(function (r) { if (trim(r["항목"])) info[trim(r["항목"])] = trim(r["값"]); });
  }
  var list = String(info["후기 카테고리"] || "").split(/[,，\n]/).map(trim).filter(function (x) { return x; });
  return list.length ? list : DEFAULT_REVIEW_CATEGORIES.slice();
}

// [홈페이지] > [후기 탭 정리하기]
// 없는 칸을 오른쪽 끝에 추가하고, 드롭다운·체크박스를 걸어요. 기존 칸과 내용은 지우지 않아요.
function setupReviewTab() {
  rememberBook();
  var ss = getBook(), ui = SpreadsheetApp.getUi();
  var sh = ss.getSheetByName("후기") || ss.insertSheet("후기");
  var lastCol = Math.max(sh.getLastColumn(), 1);
  var head = sh.getRange(1, 1, 1, lastCol).getDisplayValues()[0].map(trim);
  while (head.length && !head[head.length - 1]) head.pop();
  var added = [];
  REVIEW_HEADERS.forEach(function (h) {
    if (head.indexOf(h) >= 0 || (HEADER_ALIASES[h] && head.indexOf(HEADER_ALIASES[h]) >= 0)) return;
    head.push(h);
    added.push(h);
    sh.getRange(1, head.length).setValue(h).setFontWeight("bold");
  });
  sh.setFrozenRows(1);
  var col = function (h) {
    var i = head.indexOf(h);
    if (i < 0 && HEADER_ALIASES[h]) i = head.indexOf(HEADER_ALIASES[h]);
    return i + 1;
  };
  var rows = Math.max(sh.getMaxRows() - 1, 1);
  var area = function (h) { var c = col(h); return c ? sh.getRange(2, c, rows, 1) : null; };
  var listRule = function (values, strict) {
    return SpreadsheetApp.newDataValidation().requireValueInList(values, true).setAllowInvalid(!strict).build();
  };
  var box = SpreadsheetApp.newDataValidation().requireCheckbox().build();
  if (area("공개 여부")) area("공개 여부").setDataValidation(listRule(["공개", "비공개"], true));
  ["홈 대표 후기 여부", "발췌 여부", "게시 권한 확인 여부"].forEach(function (h) { if (area(h)) area(h).setDataValidation(box); });
  if (area("카테고리")) area("카테고리").setDataValidation(listRule(reviewCategories(), true));
  if (area("출처")) area("출처").setDataValidation(listRule(REVIEW_SOURCES, false));

  // 내용이 있는 줄: 빈 후기 ID 채우기, 빈 공개 여부 채우기 ('숨기기'에 체크돼 있으면 비공개)
  var filled = 0, last = sh.getLastRow();
  if (last >= 2) {
    var vals = sh.getRange(2, 1, last - 1, head.length).getDisplayValues();
    var cId = col("후기 ID"), cPub = col("공개 여부"), cText = col("후기 원문"), cHide = head.indexOf("숨기기") + 1;
    var used = {};
    vals.forEach(function (v) { var id = trim(v[cId - 1]); if (id) used[id] = true; });
    var n = 1;
    vals.forEach(function (v, i) {
      if (!cText || !trim(v[cText - 1])) return;
      if (cId && !trim(v[cId - 1])) {
        while (used["review-" + ("00" + n).slice(-3)]) n++;
        var id = "review-" + ("00" + n).slice(-3);
        used[id] = true;
        sh.getRange(i + 2, cId).setValue(id);
        filled++;
      }
      if (cPub && !trim(v[cPub - 1])) {
        sh.getRange(i + 2, cPub).setValue(cHide && isChecked(v[cHide - 1]) ? "비공개" : "공개");
        filled++;
      }
    });
  }

  // 기본정보에 '후기 카테고리'가 없으면 기본 목록으로 한 줄 추가
  var infoSheet = ss.getSheetByName("기본정보"), addedCat = false;
  if (infoSheet) {
    var hasCat = readTab(infoSheet).rows.some(function (r) { return trim(r["항목"]) === "후기 카테고리"; });
    if (!hasCat) { infoSheet.appendRow(["후기 카테고리", DEFAULT_REVIEW_CATEGORIES.join(", ")]); addedCat = true; }
  }

  ui.alert("후기 탭을 정리했어요",
    (added.length ? "추가한 칸: " + added.join(", ") + "\n" : "추가할 칸이 없었어요.\n") +
    (filled ? "비어 있던 후기 ID·공개 여부 " + filled + "칸을 채웠어요.\n" : "") +
    (addedCat ? "기본정보에 '후기 카테고리' 줄을 추가했어요. 가게에 맞게 바꿔 주세요.\n" : "") +
    "\n· 공개 여부·카테고리·출처는 드롭다운, 홈 대표 후기·발췌·게시 권한은 체크박스예요.\n" +
    "· '게시 권한 확인 여부'에 체크한 후기만 홈페이지에 나와요.\n" +
    "· 예전 '숨기기' 칸은 지우지 않았어요. '공개 여부'를 고른 줄은 '공개 여부'를 따라요.",
    ui.ButtonSet.OK);
}
