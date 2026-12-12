/* =========================================================
   ② 내용 설정 파일
   모든 페이지의 글, 메뉴와 가격, 사진, 연락처를 여기서만 바꾸세요.

   규칙 3가지
   1. 따옴표("") 안의 글자만 바꾸세요. 따옴표는 지우지 마세요.
   2. 줄 끝의 쉼표(,)는 지우지 마세요.
   3. 문장 안에서 줄을 바꾸고 싶으면 \n 을 넣으세요.

   항목 늘리기: { ... }, 한 덩어리를 통째로 복사해서 바로 아래에 붙여넣으세요.
   항목 지우기: { ... }, 한 덩어리를 통째로 지우세요.
   사진 바꾸기: 사진을 images 폴더에 넣고 "images/..." 의 파일 이름만 바꾸세요.
   섹션 숨기기: show: true 를 show: false 로 바꾸세요.

   자동으로 바뀌는 말
   {name}      → 가게 이름 (brand.name)
   링크에 "@dm"        → 인스타그램 DM 보내기 (contact.instagramId 로 자동, 문의용)
   링크에 "@instagram" → 인스타그램 계정
   링크에 "@map"       → 네이버 지도 길찾기
   링크에 "@phone"     → 전화 걸기

   ⚠ 지금 들어 있는 메뉴, 가격, 후기, 이야기, 이벤트는 모두 '예시'예요.
   ⚠ 아래 sheet.url 을 넣으면 메뉴·가이드·FAQ·후기·링크 등은 구글 시트에서 고쳐요.
   ========================================================= */

const SITE = {

  /* ---------- 사이트 주소 (★ 도메인을 바꿀 때 여기 한 곳만 고치세요) ----------
     https:// 로 시작하고 끝에 / 없이. 예) "https://www.chakata.kr"
     canonical, sitemap.xml, robots.txt, 공유 미리보기(og), 검색용 구조화 데이터(JSON-LD)의
     모든 주소가 이 값으로 자동으로 만들어져요.
  */
  siteUrl: "https://barchakata.kr",

  /* ---------- 방문 분석·검색엔진 등록 (★ 정식 공개 직전에 채우세요) ----------
     발급받은 값만 넣으면 모든 페이지 <head> 에 자동으로 들어가요. 도메인을 바꿀 때 siteUrl 과 함께 챙기세요.

     enabled                 true 로 바꿔야 GA4(방문 분석)가 켜져요.
     googleAnalyticsId       GA4 측정 ID. G- 로 시작해요. 예) "G-AB12CD34EF"
     googleSiteVerification  Google Search Console → 'HTML 태그' 인증 코드
     naverSiteVerification   네이버 서치어드바이저 → 'HTML 태그' 인증 코드
     bingSiteVerification    Bing Webmaster Tools → 'HTML 메타 태그' 인증 코드 (msvalidate.01)

     · 인증 코드는 content="…" 안의 값만 넣어도 되고, 받은 <meta …> 태그를 통째로 붙여도 돼요.
     · 인증 코드는 enabled 와 상관없이 값이 있으면 들어가요. (GA4 보다 먼저 등록해도 돼요)
     · GA4 는 공개 사이트(Vercel Production)에서만 켜져요. 미리보기·내 컴퓨터에서 만든 페이지에는
       들어가지 않아서, 내가 확인하느라 들어간 방문이 통계에 섞이지 않아요.
  */
  analytics: {
    enabled: true,
    googleAnalyticsId: "G-52DMPCYKGH",
    googleSiteVerification: "p3NK-bzxTJT92WObp76Nx3ntqzzg265ruUaYDNAcVZs",
    naverSiteVerification: "46f48044d5abe8b18ef6098d935c4d0fd76aac55",
    bingSiteVerification: "",
  },

  /* ---------- 구글 시트로 관리하기 (선택) ----------
     google-sheet/설치방법.txt 를 따라 만든 '웹 앱 주소'(…/exec)를 넣으면
     아래 내용은 이 파일 대신 관리 시트에서 가져와요.
       · 기본정보: 가게 이름, 설명, 주소, 전화, 인스타그램, 지도·리뷰 링크, 가격대, 오시는 길 안내
       · 페이지 문구: 첫 화면 제목·소개·버튼, 추천·이유·좌석·이야기 글, 후기·질문 제목, 맨 아래 안내 띠,
         메뉴·가이드·후기 페이지 위 소개 글 (숨기기 체크 가능)
         (값을 비우면 이 파일 글이 나와요. 사진·링크·검색 제목은 계속 이 파일에서 고쳐요)
       · 영업시간, 메뉴(+ 홈 시그니처), 메뉴분류, 주문안내, 가이드, FAQ, 후기, 이벤트
     비워두면("") 지금처럼 이 파일 내용만 써요.
  */
  sheet: {
    url: "https://script.google.com/macros/s/AKfycbziC2mmnIMsVdeiT0x1GaogdAEotquyNh2-v85oxvclprCZrziyrh6fGTRgTrkOuZUHgQ/exec",
  },

  /* ---------- 가게 기본 정보 ----------
     가게 이름은 네이버 플레이스·구글 지도에 등록된 이름과 똑같이 적어주세요.
  */
  brand: {
    name: "차카타",                                   // 가게 이름
    logo: "images/logo.svg",                         // 로고 (어두운 배경용, 글자가 흰색)
    showName: false,                                 // 상단 로고 옆에 이름 글자도 보여줄지
    slogan: "홍대 칵테일바 · 혼술하기 좋은 경의선숲길 바",                 // 첫 페이지 탭 제목 (지역 + 업종)
    description: "홍대입구역 7번 출구에서 걸어서 5분, 추억의 90년대 K-POP이 흐르는 홍대 칵테일바. 혼술도 편하고, 처음이어도 취향에 맞게 추천해 드려요. 기념일 케이크도 가져오실 수 있어요.", // 검색 결과 설명
    // 탭·검색 결과 아이콘 (구글은 ico·png 를 읽어요. 그림을 바꾸면 네 파일을 같이 바꿔 주세요)
    icons: { ico: "favicon.ico", svg: "images/favicon.svg", png: "images/favicon-192.png", apple: "images/apple-touch-icon.png" },
    shareImage: "images/share.png",                  // 카톡·SNS 공유 미리보기 이미지 (1200×630, JPG·PNG). 같은 이름으로 사진만 바꿔도 미리보기가 새로 나와요
  },

  /* ---------- 검색엔진·AI가 읽는 가게 정보 ----------
     ⚠ 네이버 플레이스·구글 지도와 글자 하나까지 똑같이 적어주세요.
     주소와 영업시간은 여기 한 곳만 고치면 첫 화면, 오시는 길, 검색 정보에 모두 반영돼요.

     acceptsReservations: 예약을 받으면 true, 안 받으면 false (AI가 "예약 돼?"에 답할 때 써요)
     hours: 요일은 Mo(월) Tu(화) We(수) Th(목) Fr(금) Sa(토) Su(일)
            적히지 않은 요일은 자동으로 '휴무'가 돼요. 새벽 영업은 closes 에 "02:00" 처럼.
     geo: 위도·경도 숫자 (구글 지도에서 가게 위치를 오른쪽 클릭하면 맨 위에 나와요. 모르면 "" 로 두기)
     hasMap: 가게 지도 주소. 비워두면 아래 contact.googleMapLink 를 써요.
     sameAs: 가게의 공식 프로필 주소 (네이버 플레이스, 카카오맵 장소 페이지 등. 단축 주소 말고 원래 주소)
             인스타그램은 contact.instagramId 로 자동으로 들어가요.
  */
  business: {
    type: "BarOrPub",
    cuisine: ["칵테일", "위스키"],
    priceRange: "1인 10,000~50,000원",
    acceptsReservations: false,
    address: {
      region: "서울특별시",
      locality: "마포구",
      street: "와우산로29길 26-8 지1층",
      postalCode: "04052",
      country: "KR",
    },
    geo: { lat: "", lng: "" },
    hasMap: "",
    sameAs: [
      "https://map.naver.com/p/entry/place/1093889943",
      "https://place.map.kakao.com/237691222",
      "https://maps.google.com/?cid=1749926884587297486", // 구글 비즈니스 프로필 (2026-12 소유권 인증)
    ],
    hours: [
      { days: ["Mo", "We", "Th", "Su"], opens: "19:00", closes: "01:00" },
      { days: ["Fr", "Sa"], opens: "19:00", closes: "02:00" },
    ],
  },

  /* ---------- 연락처와 링크 ----------
     instagramId: 인스타그램 아이디 (@ 없이). 인스타그램 버튼과 검색 정보에 쓰여요.
     phone: 전화번호 (없으면 "" 로 비우면 전화 버튼이 숨겨져요)
     naverMapLink, kakaoMapLink, googleMapLink: 지도 앱에서 우리 가게 '공유 > 링크 복사' 주소
     naverReviewLink: 네이버 플레이스 리뷰 탭 주소 (비우면 '리뷰 더 보기' 버튼 숨김)
  */
  contact: {
    instagramId: "chakatabar",
    phone: "050-71406-5171",
    naverMapLink: "https://naver.me/xprK7FIx",
    kakaoMapLink: "https://place.map.kakao.com/237691222",
    googleMapLink: "https://maps.app.goo.gl/UANznFUBHLAGEjpd8",
    naverReviewLink: "https://map.naver.com/p/entry/place/1093889943?c=15.00,0,0,0,dh&placePath=%2Freview%3FadditionalHeight%3D76%26fromPanelNum%3D1%26locale%3Dko%26svcName%3Dmap_pcv5%26timestamp%3D202611251634",
  },

  /* ---------- 상단 이동 메뉴 ---------- */
  topNav: [
    { label: "홈", link: "index.html" },
    { label: "메뉴", link: "menu.html" },
    { label: "가이드", link: "guide.html" },
    { label: "후기·FAQ", link: "reviews.html" },
    { label: "오시는 길", link: "index.html#location" },
  ],

  /* ---------- 페이지 구성 ----------
     sections 목록 순서대로 화면에 나와요.
     쓸 수 있는 섹션 이름:
     "hero", "audience", "signature", "features", "space", "about",
     "reviewsPreview", "faqPreview", "location",
     "menu", "events", "guides", "reviews", "faq"
     description: 검색 결과에 나오는 이 페이지 설명
     updated: 이 페이지 글을 실제로 고친 날짜 (sitemap.xml 의 lastmod). 글을 고칠 때마다 바꿔주세요.
              메뉴 페이지는 menu.updated, 가이드는 각 글의 updated 를 자동으로 써요.

     섹션 배경은 흰색 ↔ 연회색으로 자동으로 번갈아 나와요.
     섹션 안에 theme: "dark" 를 넣으면 그 섹션만 네이비 배경이 돼요. (지금은 특별한 한 잔 섹션)
  */
  pages: {
    "index.html": {
      sections: ["hero", "audience", "signature", "features", "space", "events", "about", "reviewsPreview", "faqPreview", "location"],
      description: "",
      updated: "2026-11-27",
    },
    "menu.html": {
      title: "메뉴·가격",
      subtitle: "", // 제목 아래 작은 글 (비우면 안 나와요)
      sections: ["menu"],
      description: "{name} 메뉴와 가격. 칵테일 14,000~18,000원, 위스키 잔 11,000원부터, 병 170,000원부터, 간단 음식 7,000원부터. 커버차지 없음.",
    },
    "guide.html": {
      title: "가이드",
      subtitle: "바가 처음인 분들이 자주 묻는 것들을 정리했어요.",
      sections: ["guides"],
      description: "홍대 혼술, 케이크 반입, 칵테일·위스키 주문하는 법, 도수 낮은 칵테일, 2차로 바 고를 때 확인할 것까지 {name}의 바 이용 가이드.",
    },
    "reviews.html": {
      title: "후기와 자주 묻는 질문",
      subtitle: "다녀간 분들의 이야기와 많이 받는 질문을 모았어요.",
      sections: ["reviews", "faq"],
      description: "{name} 방문 후기와 예약 여부, 케이크 반입, 콜키지, 혼술, 단체 인원, 주차에 대한 자주 묻는 질문.",
      updated: "2026-11-27",
    },
  },

  /* =========================================================
     홈 (index.html)
     ========================================================= */

  /* ---------- 첫 화면 ----------
     description: "어떤 바인지" 한 문장 정의 (지역 + 업종 + 특징). AI가 가장 먼저 읽는 문장이에요.
     note: 비워두면 business.hours 로 영업시간이 자동으로 들어가요.
  */
  hero: {
    showLogo: false, // 상단 메뉴 줄에 로고가 있어서 첫 화면에는 다시 넣지 않아요
    title: "추억의 90년대\nK-POP이 흐르는,\n홍대 칵테일바",
    description: "홍대입구역 7번 출구에서 걸어서 5분,\n경의선숲길에 있는 바 {name}.\n혼술도 편하고, 처음이어도 취향에 맞는 한 잔을 추천해 드려요.",
    primaryButton: { text: "메뉴·가격 보기", link: "menu.html" },
    secondaryButton: { text: "오시는 길", link: "index.html#location" },
    note: "",
    image: "images/hero-sign-night.jpg",              // PC·태블릿 (가로 사진, 간판이 오른쪽)
    imageMobile: "images/hero-sign-night-mobile.jpg", // 휴대폰 (세로 사진, 간판이 위쪽). 비우면 위 사진을 같이 써요
    imageAlt: "어두운 밤, 하얀 형광등 위에 빨간 글씨로 차카타라고 쓰인 가게 간판",
  },

  /* ---------- 이런 분께 추천 ----------
     왼쪽에 제목·설명, 오른쪽에 아이콘 카드가 나와요.
     icon: 카드 위 그림. 쓸 수 있는 이름 (그대로 복사해서 쓰세요)
       "glass" 위스키잔  "cocktail" 칵테일잔  "wine" 와인잔  "heart" 하트  "people" 여러 명
       "user" 한 명  "clock" 시계  "music" 음악  "moon" 달  "leaf" 잎  "chat" 말풍선  "pin" 위치
  */
  audience: {
    show: true,
    title: "이런 순간, 추천해요",
    subtitle: "",
    items: [
      { icon: "", who: "홍대에서 혼술하고 싶을 때", situation: "바 좌석에 앉으면 직원과 이야기하며 \n 혼자서도 편하게 마실 수 있어요." },
      { icon: "", who: "데이트 코스 정할 때", situation: "추억의 90년대 K-POP을 들으며\n 둘이 조용히 이야기 나누기 좋아요." },
      { icon: "", who: "기념일을 챙기고 싶을 때", situation: "생일이나 기념일처럼 축하할 일이 있다면,\n 기념일 케이크를 가져와서 함께 드실 수 있어요." },
      { icon: "", who: "간단하게 한 잔 더 하고 싶을 때", situation: "한 잔으로 가볍게 마무리하기 좋아요.\n  6명까지 함께 오실 수 있어요." },
    ],
  },

  /* ---------- {name}만의 특별한 한 잔 (홈 미리보기) ----------
     ⚠ 사장님 요청: 화면에 '시그니처'라는 말은 쓰지 않아요.
     base: 베이스 술 / tags: 맛 태그 / strength: 도수 "약", "중", "강"
  */
  signature: {
    show: true,
    theme: "dark",
    split: true, // 제목을 왼쪽, 메뉴를 오른쪽에 두기 (false 면 제목이 위로 가요)
    title: "{name}만의\n특별한 한 잔",
    subtitle: "이 한 잔이 궁금해서 \n 찾아오시는 분들도 있어요.",
    items: [
      // ⚠ 사진(images/special-1.svg 는 임시 그림)·가격·설명은 자세한 내용을 받으면 바꿔 주세요.
      { image: "images/special_11.jpeg", name: "초면에 실례합니다", base: "", tags: ["도수와 가격은 랜덤! \n 바 좌석에 앉은 분만 주문 가능! "], strength: "", price: "16,000~22,000원", description: "처음 오신 분의 첫인상에 맞춰 만들어 드리는 칵테일이에요." },
    ],
    moreButton: { text: "전체 메뉴·가격 보기", link: "menu.html" },
  },

  /* ---------- 우리 바를 고를 이유 ----------
     feature: 특징 (제목) / benefit: 손님에게 좋은 점 (숫자나 근거를 넣으면 더 좋아요)
  */
  features: {
    show: true,
    title: "{name}를 선택하는 이유",
    subtitle: "",
    items: [
      { image: "images/feature-1.jpg", feature: "흔한 팝·재즈 대신 추억의 90년대 K-POP", benefit: "보통 바에서 듣는 팝송이나 재즈가 아니라, 추억의 90년대 K-POP을 들으며 칵테일과 위스키를 마셔요." },
      { image: "images/feature_3.jpg", feature: "처음이어도 설명과 함께 추천", benefit: "칵테일·위스키를 잘 몰라도 괜찮아요. 좋아하는 맛을 말하면 사장님이 재료와 도수까지 설명하며 골라 드려요." },
      { image: "images/feature-2.jpeg", feature: "기념일 케이크 반입 가능", benefit: "기념일 케이크는 가져와서 드실 수 있어요. 케이크 외 외부 음식과 콜키지는 안 돼요." },
    ],
  },

  /* ---------- 공간 ---------- */
  space: {
    show: true,
    title: "좌석 안내",
    subtitle: "",
    items: [
      { image: "images/bar.jpeg", name: "바 좌석", seats: "", description: "바텐더와 대화하며 취향에 맞는 한 잔을 찾기 좋은 자리" },
      { image: "images/table.jpeg", name: "테이블석", seats: "", description: "2~4명이 조용히 이야기 나누기 좋은 자리" },
    ],
    note: "예약은 받지 않아요. 오시기 직전에 연락 주시면 자리가 있는지 확인해 드려요. 공간이 작아 6명까지 함께 오실 수 있어요.",
  },

  /* ---------- 우리 바 이야기 ----------
     언제, 어떤 생각으로 문을 열었는지 실제 내용만 적어주세요.
  */
  about: {
    show: true,
    title: "{name} 이야기",
    story: "2024년에 문을 연 홍대 칵테일바예요.\n칵테일과 위스키가 처음인 분께도 좋아하는 맛을 여쭤보고,\n한 잔 한 잔 정성껏 골라 드리는 걸 가장 중요하게 생각해요.\n90년대 음악과 드라마를 좋아하는 사장님이 팝이나 재즈 대신 추억의 90년대 K-POP을 틀어 두고,\n혼자 와도, 둘이 와도 오래 머물고 싶은 바를 만들고 있어요.",
    // 이야기 아래 사진 (선택). 비우면("") 글만 보여요. 가로로 긴 사진이 잘 어울려요.
    image: "",
    imageAlt: "",
  },

  /* ---------- 홈에 보여줄 후기·질문 개수 ----------
     내용은 아래 reviews, faq 에서 앞에서부터 가져와요.
  */
  reviewsPreview: { show: true, moreText: "후기 더 보기" }, // 보여 줄 개수는 reviews.homeCount 에서 정해요
  faqPreview: { show: true, count: 3, moreText: "질문 더 보기" },

  /* ---------- 오시는 길 ----------
     주소·영업시간·휴무일은 business 에서 자동으로 들어가요.
     entrance: 입구 찾는 법 (지하·2층 바는 꼭 적어주세요)
     info: 그 밖의 안내 (라스트오더, 주차, 교통 등)
  */
  location: {
    show: true,
    title: "{name} 오시는 길",
    addressDetail: "홍대입구역 7번 출구(AK몰·굿즈샵 방면)에서 걸어서 약 5분",
    mapEmbed: true,
    // 지도에 핀을 찍을 때 구글 지도에서 검색하는 말이에요. 층수(지1층 등)를 넣으면 구글이 못 찾으니 빼고,
    // 가게 이름 + 도로명 주소로 적어주세요. 비워두면("") 위 business 주소를 그대로 써요.
    mapQuery: "차카타 서울특별시 마포구 와우산로29길 26-8",
    entrance: "커피벌스데이 카페 근처, 가볼래 빌딩 지하 1층에 있어요.",
    info: [
      { label: "라스트오더", value: "마감 1시간 전 (월·수·목·일 00:00, 금·토 01:00)" },
      { label: "주차", value: "주차할 수 없어요. 근처 공영주차장을 이용해 주세요." },
      { label: "반려동물", value: "함께 들어오실 수 없어요." },
      { label: "대중교통", value: "홍대입구역 7번 출구 (AK몰·굿즈샵 방면)" },
      { label: "영업시간 안내", value: "영업시간은 바뀔 수 있어요. 방문 전 인스타그램에서 확인해 주세요." },
    ],
  },

  /* =========================================================
     메뉴 (menu.html)
     ========================================================= */

  /* ---------- 메뉴판 ----------
     summary: 메뉴 페이지 맨 위 가격 요약 한 줄 (AI가 "얼마야?"에 답할 때 써요). 비우면("") 요약 칸이 숨겨지고 최종 수정일만 작게 보여요.
     updated: 메뉴·가격을 마지막으로 고친 날짜 (고칠 때마다 바꿔주세요)
     price: 잔 가격 / bottlePrice: 병 가격 (없으면 "")
     tags: 맛 태그 (없으면 []) / strength: 도수 "약", "중", "강" (없으면 "")
     feature: true 인 분류는 메뉴 위 버튼 없이 따로 크게 보여요 (주의사항이 긴 메뉴용. 메뉴가 하나면 메뉴 이름이 칸 제목이 돼요)
     notes: 메뉴 아래 작은 글씨 주의사항. 한 줄에 하나씩 적어요.
            "- " 로 시작하면 목록, "* " 로 시작하면 강조 문단, **글자** 는 굵게 보여요. "" 는 빈 줄.
  */
  menu: {
    show: true,
    // 가격 요약은 메뉴 페이지를 실제 메뉴판으로 쓰기 위해 비워 뒀어요. 다시 보이게 하려면 아래 줄을 summary 에 넣으세요.
    // "칵테일 14,000~18,000원 · 위스키 잔 11,000~27,000원, 병 170,000~420,000원 · 와인 잔 10,000원, 병 50,000~85,000원 · 병맥주 10,000~12,000원 · 간단 음식 7,000~16,000원 · 커버차지 없음"
    summary: "",
    updated: "",
    hideUpdated: false, // true 면 메뉴 페이지에 '최종 수정일' 글자만 숨겨요 (시트: 기본정보 > 메뉴 최종 수정일 숨기기)
    glassLabel: "잔",
    bottleLabel: "병",
    strengthLabel: "도수",
    notesLabel: "아래 내용 필독", // 주의사항(notes) 위 작은 제목
    // 메뉴 위 안내 문구. \n 을 넣은 곳에서 줄이 바뀌어요. (시트 '기본정보 > 메뉴 안내 문구'가 있으면 그걸 써요)
    legendTitle: "칵테일 주문 안내", // 안내 문구 위 제목 (비우면 제목 없이 문구만)
    legendGroup: "칵테일",           // 이 묶음 대제목 바로 아래에 안내 문구가 나와요 (비우면 메뉴 맨 위)
    legend: "특정 알러지가 있으신 분은 말씀 부탁드려요.\n하단 메뉴 이외의 칵테일을 원하실 경우 따로 문의주세요.\n매장 상황에 따라 메뉴는 변경될 수 있어요.",
    categories: [
      {
        name: "편하게 마실 수 있는 칵테일 (10도 이하)",
        group: "칵테일", groupEn: "COCKTAIL", short: "10도 이하", // 메뉴 위 버튼: 묶음 이름 / 영문 / 버튼 글자
        description: "",
        items: [
          { name: "깔루아 밀크", description: "Kahlua Milk · 커피리큐르, 우유", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "미도리 사워", description: "Midori Sour · 멜론리큐르, 레몬, 설탕시럽, 사이다", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "블러디 메리", description: "Bloody Mary · 보드카, 토마토주스, 레몬, 소금, 후추, 타바스코소스, 우스터소스", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "블루 하와이", description: "Blue Hawaii · 럼, 코코넛럼, 코코넛밀크, 레몬, 설탕시럽, 파인애플주스", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "스푸모니", description: "Spumoni · 캄파리, 자몽주스, 토닉워터", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "차이나 블루", description: "China Blue · 블루큐라소, 리치리큐르, 레몬, 설탕시럽, 자몽주스", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "프란젤리코 밀크", description: "Frangelico Milk · 헤이즐넛리큐르, 우유", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "피치 피즈", description: "Peach Fizz · 복숭아리큐르, 레몬, 설탕시럽, 탄산수", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
        ],
      },
      {
        name: "술맛이 적당히 느껴지는 칵테일 (25도 이하)",
        group: "칵테일", groupEn: "COCKTAIL", short: "25도 이하", // 메뉴 위 버튼: 묶음 이름 / 영문 / 버튼 글자
        description: "",
        items: [
          { name: "그래스호퍼", description: "Grasshopper · 민트리큐르, 카카오리큐르, 우유", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "다이키리", description: "Daiquiri · 럼, 레몬, 라임, 설탕시럽", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "롱 아일랜드 아이스티", description: "Long Island Iced Tea · 럼, 진, 보드카, 오렌지리큐르, 레몬, 사워믹스, 설탕시럽, 콜라", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "리치 마티니", description: "Lychee Martini · 보드카, 리치리큐르, 레몬, 설탕시럽", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "브랜디 알렉산더", description: "Brandy Alexander · 꼬냑, 카카오리큐르, 우유", tags: [], strength: "", price: "17,000원", bottlePrice: "", badge: "", image: "" },
          { name: "싱가폴 슬링 (래플스)", description: "Singapore Sling (Raffles) · 진, 체리리큐르, 베네딕틴, 오렌지리큐르, 석류시럽, 파인애플주스, 체리", tags: [], strength: "", price: "16,000원", bottlePrice: "", badge: "", image: "" },
          { name: "오르가즘", description: "Orgasm · 아몬드리큐르, 커피리큐르, 베일리스", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "에스프레소 마티니", description: "Espresso Martini · 보드카, 에스프레소, 커피리큐르, 설탕시럽", tags: [], strength: "", price: "15,000원", bottlePrice: "", badge: "", image: "" },
          { name: "위스키 하이볼", description: "Whisky Highball · 위스키, 탄산(토닉워터, 진저에일, 탄산수 중 선택)", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "프렌치 김렛", description: "French Gimlet · 진, 엘더플라워리큐르, 레몬, 라임, 설탕시럽", tags: [], strength: "", price: "15,000원", bottlePrice: "", badge: "", image: "" },
          { name: "프렌치 마티니", description: "French Martini · 보드카, 베리리큐르, 파인애플주스", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
        ],
      },
      {
        name: "천천히 마시기 좋은 칵테일 (25도 이상)",
        group: "칵테일", groupEn: "COCKTAIL", short: "25도 이상", // 메뉴 위 버튼: 묶음 이름 / 영문 / 버튼 글자
        description: "",
        items: [
          { name: "갓파더", description: "Godfather · 위스키, 아몬드리큐르, 훈연", tags: [], strength: "", price: "17,000원", bottlePrice: "", badge: "", image: "" },
          { name: "김렛", description: "Gimlet · 진, 레몬, 라임, 설탕시럽", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "네그로니", description: "Negroni · 진, 캄파리, 스윗베르무트", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "드라이 마티니", description: "Dry Martini · 진, 드라이베르무트, 올리브", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "러스티 네일", description: "Rusty Nail · 위스키, 드람브이", tags: [], strength: "", price: "17,000원", bottlePrice: "", badge: "", image: "" },
          { name: "마가리타", description: "Margarita · 데낄라, 오렌지리큐르, 레몬, 라임, 소금", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "블랙 러시안", description: "Black Russian · 보드카, 커피리큐르", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "올드 패션드", description: "Old Fashioned · 위스키, 설탕시럽, 앙고스투라비터, 오렌지껍질, 체리", tags: [], strength: "", price: "18,000원", bottlePrice: "", badge: "", image: "" },
          { name: "잭 로즈", description: "Jack Rose · 깔바도스, 석류시럽, 레몬", tags: [], strength: "", price: "15,000원", bottlePrice: "", badge: "", image: "" },
          { name: "카타르시스", description: "Catharsis · 151럼, 아몬드리큐르, 레몬, 설탕시럽", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
          { name: "파우스트", description: "Faust · 럼, 151럼, 카시스", tags: [], strength: "", price: "14,000원", bottlePrice: "", badge: "", image: "" },
        ],
      },
      {
        name: "논알콜",
        group: "칵테일", groupEn: "COCKTAIL", short: "논알콜", // 메뉴 위 버튼: 묶음 이름 / 영문 / 버튼 글자
        // 논알콜 주문 주의사항: 메뉴 페이지의 논알콜 칸 제목 아래에 나와요
        description: "술을 못 드시는 일행이 있는 팀을 위해 논알콜 메뉴도 준비했어요. 다만 차카타는 술집이라 논알콜 메뉴만으로는 주문이 어려운 점 참고와 양해 부탁드려요.",
        items: [
          { name: "별똥별", description: "Shooting Star (Mocktail) · 체리시럽, 블루베리시럽, 바닐라에센스, 레몬, 우유, 파핑캔디", tags: [], strength: "", price: "10,000원", bottlePrice: "", badge: "", image: "" },
          { name: "복숭아꽃", description: "Peach Flower (Mocktail) · 복숭아시럽, 사과주스, 레몬, 석류시럽, 탄산수", tags: [], strength: "", price: "10,000원", bottlePrice: "", badge: "", image: "" },
        ],
      },
      {
        // 사장님 요청: 칵테일 맨 아래(위스키 앞)에 버튼 없이 따로. 주의사항은 사장님 글 그대로예요.
        name: "초면에 실례합니다",
        feature: true,
        description: "",
        items: [
          {
            name: "초면에 실례합니다", description: "", tags: [], strength: "", price: "16,000~22,000원", bottlePrice: "", badge: "도수 랜덤", image: "",
            notes: [
              "- 주문하신 분의 **첫인상만 보고 떠오르는 이미지대로 사장이 랜덤하게 만드는 칵테일**입니다.",
              "- 맛과 비주얼이 **취향에 맞지 않아도 책임지지 않습니다!**",
              "- 얼굴을 보고 고민할 시간이 필요하므로 **바 좌석에 앉은 분만 주문 가능**합니다.",
              "- 첫인상을 반영한 칵테일이므로 **사장과 초면이 아닌 분은 주문 불가**합니다.",
              "- 칵테일 **도수와 가격은 랜덤**입니다. 위 표기 된 가격 내로 재료에 따라 양심껏 받겠습니다. (왜 제꺼만 비싸요? 금지ㅠ)",
              "- 정해진 레시피가 없다보니 만드는 시간이 오래 걸립니다! 손님이 많을 때 해당 메뉴를 주문 하실 경우 제공 순서가 뒤로 밀릴 수 있습니다.",
              "- 내 이미지가 뭐길래..? 하고 상처받기 금지. (취향을 맞춰드리는 것까진 어려울 수 있으나 못먹을 맛으로 만들진 않습니다 걱정마세요!)",
              "",
              "* **그냥 테이블에서 주문하면 안되냐 문의가 많습니다**ㅠㅠ! 만드는(고민하는) 시간이 오래 걸리기도 하고, 아무렇게나 대충 만들어드리면 사실 의미가 없기 때문에 **저와 소통을 할 수 있는 바에서만 주문을 받는 점** 양해부탁드립니다. 만들어드린 후, 관련하여 **설명을 드리고 피드백도 받는 등 대화가 필요한 칵테일**입니다.",
              "* **바에서 주문 후 다시 테이블로 옮겨드리는 것은 어렵습니다.** 홀 테이블에 계시다 해당 칵테일 주문을 위해 바 좌석으로 이동 후 칵테일만 받고 다시 원래 테이블로 돌아가길 원하시는 분들이 종종 계십니다. 이럴 경우 한팀이 두 자리를 차지하게 되는 등 운영이 원활하게 이루어지지 않아 해당 칵테일을 위해 자리를 이동하는 것은 불가한 점 양해부탁드립니다.. **좌석이 많이 비어있어도 마찬가지로 해당 사유로 인한 이동은 어렵습니다.**",
            ],
          },
        ],
      },
      {
        name: "싱글몰트 위스키",
        group: "위스키", groupEn: "WHISKY", short: "싱글몰트", // 메뉴 위 버튼: 묶음 이름 / 영문 / 버튼 글자
        description: "",
        items: [
          { name: "글렌피딕 12년", description: "Glenfiddich 12y", tags: [], strength: "", price: "13,000원", bottlePrice: "230,000원", badge: "", image: "" },
          { name: "글렌피딕 15년", description: "Glenfiddich 15y", tags: [], strength: "", price: "17,000원", bottlePrice: "290,000원", badge: "", image: "" },
          { name: "글렌모렌지 오리지널", description: "Glenmorangie Original", tags: [], strength: "", price: "13,000원", bottlePrice: "230,000원", badge: "", image: "" },
          { name: "글렌모렌지 라산타", description: "Glenmorangie The Lasanta", tags: [], strength: "", price: "17,000원", bottlePrice: "290,000원", badge: "", image: "" },
          { name: "글렌모렌지 퀸타루반", description: "Glenmorangie The Quinta Ruban", tags: [], strength: "", price: "16,000원", bottlePrice: "250,000원", badge: "", image: "" },
          { name: "글렌모렌지 넥타", description: "Glenmorangie The Nectar", tags: [], strength: "", price: "19,000원", bottlePrice: "310,000원", badge: "", image: "" },
          { name: "맥켈란 더블캐스크 12년", description: "Macallan Double Cask 12y", tags: [], strength: "", price: "14,000원", bottlePrice: "240,000원", badge: "", image: "" },
          { name: "발베니 더블우드 12년", description: "Balvenie 12y Doublewood", tags: [], strength: "", price: "15,000원", bottlePrice: "250,000원", badge: "", image: "" },
          { name: "달모어 12년", description: "Dalmore 12y", tags: [], strength: "", price: "15,000원", bottlePrice: "250,000원", badge: "", image: "" },
          { name: "달모어 15년", description: "Dalmore 15y", tags: [], strength: "", price: "27,000원", bottlePrice: "420,000원", badge: "", image: "" },
          { name: "글렌리벳 12년", description: "Glenlivet 12y", tags: [], strength: "", price: "13,000원", bottlePrice: "230,000원", badge: "", image: "" },
          { name: "카발란 디스틸러리 셀렉트", description: "Kavalan Distillery Select", tags: [], strength: "", price: "13,000원", bottlePrice: "230,000원", badge: "", image: "" },
          { name: "쿨일라 12년", description: "Caol Ila 12y", tags: [], strength: "", price: "15,000원", bottlePrice: "250,000원", badge: "", image: "" },
          { name: "아드벡 10년", description: "Ardbeg 10y", tags: [], strength: "", price: "15,000원", bottlePrice: "250,000원", badge: "", image: "" },
          { name: "아드벡 우거다일", description: "Ardbeg Uigeadail", tags: [], strength: "", price: "20,000원", bottlePrice: "330,000원", badge: "", image: "" },
          { name: "탈리스커 10년", description: "Talisker 10y", tags: [], strength: "", price: "13,000원", bottlePrice: "230,000원", badge: "", image: "" },
          { name: "라프로익 10년", description: "Laphroaig 10y", tags: [], strength: "", price: "13,000원", bottlePrice: "230,000원", badge: "", image: "" },
        ],
      },
      {
        name: "프렌치 위스키",
        group: "위스키", groupEn: "WHISKY", short: "프렌치", // 메뉴 위 버튼: 묶음 이름 / 영문 / 버튼 글자
        description: "",
        items: [
          { name: "벨부아 파인 그레인 피니쉬", description: "Bellevoye Fine Grain Finish", tags: [], strength: "", price: "15,000원", bottlePrice: "250,000원", badge: "", image: "" },
          { name: "벨부아 소테른 피니쉬", description: "Bellevoye Sauternes Finish", tags: [], strength: "", price: "17,000원", bottlePrice: "290,000원", badge: "", image: "" },
        ],
      },
      {
        name: "아메리칸 위스키",
        group: "위스키", groupEn: "WHISKY", short: "아메리칸", // 메뉴 위 버튼: 묶음 이름 / 영문 / 버튼 글자
        description: "",
        items: [
          { name: "메이커스 마크", description: "Maker's Mark", tags: [], strength: "", price: "11,000원", bottlePrice: "170,000원", badge: "", image: "" },
          { name: "와일드 터키 101 8년", description: "Wild Turkey 8y", tags: [], strength: "", price: "11,000원", bottlePrice: "170,000원", badge: "", image: "" },
          { name: "우드포드 리저브", description: "Woodford Reserve", tags: [], strength: "", price: "13,000원", bottlePrice: "230,000원", badge: "", image: "" },
          { name: "불렛 버번", description: "Bulleit Bourbon", tags: [], strength: "", price: "11,000원", bottlePrice: "170,000원", badge: "", image: "" },
          { name: "불렛 라이", description: "Bulleit Rye", tags: [], strength: "", price: "12,000원", bottlePrice: "", badge: "", image: "" },
        ],
      },
      // 잔만 파는 메뉴는 price 만, 병만 파는 메뉴는 bottlePrice 만 적어요. (같은 칸에 병 가격이 있으면 '잔'·'병' 표시가 붙어요)
      {
        name: "브랜디",
        group: "기타 주류", groupEn: "OTHER DRINKS", short: "브랜디", // 메뉴 위 버튼: 묶음 이름 / 영문 / 버튼 글자
        description: "",
        items: [
          { name: "헤네시 V.S.O.P", description: "Hennessy V.S.O.P", tags: [], strength: "", price: "13,000원", bottlePrice: "230,000원", badge: "", image: "" },
          { name: "레미마틴 V.S.O.P", description: "Remy Martin V.S.O.P", tags: [], strength: "", price: "13,000원", bottlePrice: "230,000원", badge: "", image: "" },
          { name: "샤또 뒤 브뤼이 깔바도스", description: "Chateau du Breuil Calvados V.S.O.P", tags: [], strength: "", price: "11,000원", bottlePrice: "", badge: "", image: "" },
        ],
      },
      {
        name: "와인",
        group: "기타 주류", groupEn: "OTHER DRINKS", short: "와인", // 메뉴 위 버튼: 묶음 이름 / 영문 / 버튼 글자
        description: "",
        // sub: 한 칸 안에서 다시 나눌 때 쓰는 작은 제목 (화이트 와인, 레드 와인). 필요 없으면 지워도 돼요.
        items: [
          { sub: "화이트 와인", name: "하우스 와인", description: "House White", tags: [], strength: "", price: "10,000원", bottlePrice: "", badge: "", image: "" },
          { sub: "화이트 와인", name: "도멘 드 레헤, 그로 망상", description: "Domaine de L'Herre Gros Manseng · France / Gros Manseng 100% / semi-sweet", tags: [], strength: "", price: "", bottlePrice: "50,000원", badge: "", image: "" },
          { sub: "화이트 와인", name: "웬티 모닝 포그 샤도네이", description: "Wente Morning Fog Chardonnay · USA / Chardonnay 100%", tags: [], strength: "", price: "", bottlePrice: "75,000원", badge: "", image: "" },
          { sub: "화이트 와인", name: "누알라 소비뇽 블랑", description: "Nuala Sauvignon Blanc · New Zealand / Sauvignon Blanc 100% / Vivino 4.3", tags: [], strength: "", price: "", bottlePrice: "85,000원", badge: "", image: "" },
          { sub: "레드 와인", name: "하우스 와인", description: "House Red", tags: [], strength: "", price: "10,000원", bottlePrice: "", badge: "", image: "" },
          { sub: "레드 와인", name: "콥케 파인 루비 포트", description: "Kopke Fine Ruby Port · Portugal / 주정강화와인 / sweet", tags: [], strength: "", price: "10,000원", bottlePrice: "50,000원", badge: "", image: "" },
          { sub: "레드 와인", name: "콘티 제카 돈나 마르지아 프리미티보", description: "Conti Zecca Donna Marzia Primitivo · Italy / Primitivo 100%", tags: [], strength: "", price: "", bottlePrice: "75,000원", badge: "", image: "" },
          { sub: "레드 와인", name: "도멘 드 레뀌, 노비스 시라", description: "Domaine de L'Ecu Nobis Syrah · France / Syrah 100%", tags: [], strength: "", price: "", bottlePrice: "85,000원", badge: "", image: "" },
        ],
      },
      {
        name: "병맥주",
        group: "기타 주류", groupEn: "OTHER DRINKS", short: "병맥주", // 메뉴 위 버튼: 묶음 이름 / 영문 / 버튼 글자
        description: "",
        items: [
          { name: "꿀꺽", description: "Ggul Ggeok · 대한민국 국제 맥주대회 2023 은상 수상, 깔끔한 맛의 국산 라거 맥주", tags: [], strength: "", price: "10,000원", bottlePrice: "", badge: "", image: "" },
          { name: "빅 웨이브", description: "Big Wave · 깔끔한 목넘김과 산뜻한 열대과일향이 특징적인 미국 골든 에일", tags: [], strength: "", price: "10,000원", bottlePrice: "", badge: "", image: "" },
          { name: "기네스 드래프트", description: "Guinness Draught · 크리미한 거품과 편한 목넘김의 아일랜드 흑맥주", tags: [], strength: "", price: "12,000원", bottlePrice: "", badge: "", image: "" },
        ],
      },
      {
        name: "간단 음식",
        group: "안주류", groupEn: "FOOD", short: "간단 음식", // 메뉴 위 버튼: 묶음 이름 / 영문 / 버튼 글자
        description: "",
        items: [
          { name: "블루베리 브리치즈 구이", description: "브리치즈, 꿀, 블루베리, 견과류, 크래커", tags: [], strength: "", price: "16,000원", bottlePrice: "", badge: "", image: "" },
          { name: "콘치즈 나쵸", description: "콘치즈, 나쵸, 도리토스", tags: [], strength: "", price: "16,000원", bottlePrice: "", badge: "", image: "" },
          { name: "후랑크 소세지", description: "소세지, 메쉬드포테이토, 치폴레소스", tags: [], strength: "", price: "15,000원", bottlePrice: "", badge: "", image: "" },
          { name: "하몽&크래커", description: "하몽, 메이플 버터, 크래커", tags: [], strength: "", price: "13,000원", bottlePrice: "", badge: "", image: "" },
          { name: "올리브&치즈", description: "그린올리브, 스모크치즈, 크림치즈체리페퍼", tags: [], strength: "", price: "12,000원", bottlePrice: "", badge: "", image: "" },
          { name: "설탕 자몽", description: "설탕을 뿌려 겉을 살짝 코팅한 자몽", tags: [], strength: "", price: "9,000원", bottlePrice: "", badge: "", image: "" },
          { name: "팝콘", description: "주문 즉시 돌린 따끈한 팝콘", tags: [], strength: "", price: "7,000원", bottlePrice: "", badge: "", image: "" },
        ],
      },
    ],
    notes: {
      title: "위스키 주문 안내",
      before: "위스키", // 묶음 이름이면 그 대제목 바로 아래, 칸 이름이면 그 칸 바로 위. 비우면 메뉴 맨 아래
      rows: [ // 시트 '주문안내' 탭이 있으면 그 내용을 써요
        { label: "위스키", value: "진열장에 있는 위스키 중 메뉴판에 없는 것도 주문할 수 있어요." },
        { label: "병 보관", value: "병으로 주문한 위스키는 2개월간 보관해 드려요." },
      ],
    },
  },

  /* ---------- 이벤트 ----------
     ⚠ 날짜가 지난 이벤트는 바로 지워주세요. 없으면 items: [] (emptyText 가 보여요)
  */
  events: {
    show: false, // 진행하는 이벤트가 생기면 true 로 바꾸고 아래에 적어주세요
    title: "이벤트",
    items: [
      // { date: "매주 금요일 21:00", title: "이벤트 이름", description: "한 줄 설명" },
    ],
    emptyText: "지금 진행 중인 이벤트가 없어요. 새 소식은 인스타그램에서 먼저 알려드려요.",
  },

  /* =========================================================
     가이드 (guide.html + 글마다 guide-주소.html)
     ========================================================= */

  /* ---------- 가이드 글 ----------
     손님이 AI나 검색창에 물어볼 질문을 제목으로 쓰고, summary 첫 문장에 답을 적으세요.
     slug: 글 주소 (영어 소문자, 숫자, - 만). 예) "how-to-order" → guide-how-to-order.html
     published: 처음 올린 날짜 (한 번 정하면 바꾸지 않아요)
     updated: 마지막으로 고친 날짜 (글을 고칠 때마다 바꿔주세요)
     body: 소제목(heading)과 내용(text)
     related: 글 끝에 보여줄 관련 페이지 링크
     image: 대표 사진 (가로 1200×630, JPG·PNG 권장. images 폴더에 넣고 "images/파일이름.jpg")
            가이드 목록 카드 맨 위, 글의 짧은 답 아래, 카톡·SNS 공유 미리보기에 함께 쓰여요. 비워두면("") 사진 없이 나와요.
     imageAlt: 사진에 무엇이 찍혔는지 한 문장 (예: "차카타 바 좌석에서 칵테일을 만드는 모습"). 비우면 글 제목을 써요.
  */
  guides: {
    show: true,
    answerLabel: "짧은 답",
    items: [
      {
        slug: "solo-drinking-hongdae",
        title: "홍대에서 혼술하기 좋은 바는?",
        summary: "{name}는 홍대입구역 7번 출구에서 걸어서 5분 거리의 칵테일바예요. 바 좌석에 앉아 직원과 이야기하며 혼자서도 편하게 마실 수 있고, 처음이어도 취향에 맞게 추천해 드려요.",
        image: "images/guide-solo-backbar.jpg",
        imageAlt: "차카타 바 좌석에서 보이는 백바와 위에 걸린 와인잔·칵테일잔",
        published: "2026-11-27",
        updated: "2026-11-27",
        body: [
          { heading: "자리", text: "{name}에는 바 좌석과 테이블석이 있어요. 혼자 오셨다면 바 좌석에 앉아 직원과 이야기하며 마시기 좋아요. 예약은 받지 않고 오시는 순서대로 안내하며, 금·토요일 밤은 일찍 자리가 찰 수 있어요." },
          { heading: "주문하는 법", text: "칵테일 이름을 몰라도 괜찮아요. 좋아하는 맛과 원하는 도수를 말하면 취향에 맞게 추천해 드려요. 술이 약하다면 10도 이하의 '편하게 마실 수 있는 칵테일'부터 시작해 보세요." },
          { heading: "가격", text: "칵테일은 14,000~18,000원, 위스키는 잔 11,000원부터예요. 커버차지는 없어요." },
          { heading: "영업시간", text: "화요일은 쉬어요. 월·수·목·일은 19:00~01:00, 금·토는 19:00~02:00까지 열고, 라스트오더는 마감 1시간 전이에요." },
        ],
        related: [
          { text: "메뉴·가격 보기", link: "menu.html" },
          { text: "오시는 길", link: "index.html#location" },
        ],
      },
      {
        slug: "cake-friendly-bar-hongdae",
        title: "홍대에서 케이크 들고 갈 수 있는 바는?",
        summary: "{name}는 기념일 케이크를 가져와서 드실 수 있는 홍대입구역 근처 칵테일바예요. 케이크 외 외부 음식과 콜키지는 안 되고, 6명까지 함께 오실 수 있어요.",
        image: "images/guide_cake.jpeg", // 사진을 넣으면 예) "images/guide-cake.jpg"  — 추천 사진: 케이크와 칵테일이 함께 놓인 테이블
        imageAlt: "",
        published: "2026-11-27",
        updated: "2026-11-27",
        body: [
          { heading: "케이크 반입", text: "생일이나 기념일처럼 축하할 일이 있다면 케이크를 가져와서 드실 수 있어요. 케이크 외 다른 외부 음식은 드실 수 없고, 술이 주요 판매 품목이라 콜키지도 받지 않아요." },
          { heading: "인원과 자리", text: "공간이 작아 6명까지 함께 오실 수 있고, 7명 이상 단체는 받지 않아요. 예약은 받지 않지만, 오시기 직전에 연락 주시면 자리가 있는지 확인해 드려요. 금·토요일 밤은 일찍 자리가 찰 수 있어요." },
          { heading: "술을 잘 못 마시는 일행이 있다면", text: "10도 이하로 편하게 마실 수 있는 칵테일이 8가지 있고, 논알콜 칵테일도 만들어 드려요. 다만 논알콜만 주문할 수는 없고, 알콜 음료를 1잔 이상 주문해 주셔야 해요." },
          { heading: "가격", text: "칵테일은 14,000~18,000원, 위스키는 잔 11,000원부터예요. 커버차지는 없어요." },
        ],
        related: [
          { text: "자주 묻는 질문", link: "reviews.html#faq" },
          { text: "오시는 길", link: "index.html#location" },
        ],
      },
      {
        slug: "how-to-order-cocktail",
        title: "칵테일 바가 처음이라면 어떻게 주문할까?",
        summary: "칵테일 이름을 몰라도 괜찮아요. 좋아하는 맛(달콤, 상큼, 쌉쌀)과 원하는 도수(약, 중, 강)만 말하면 바텐더가 골라줘요.",
        image: "images/guide-order-shelf.jpg",
        imageAlt: "칵테일에 쓰는 리큐어와 진·럼·보드카, 위스키가 진열된 차카타 백바 선반",
        published: "2026-11-24",
        updated: "2026-11-26",
        body: [
          { heading: "1. 맛과 도수를 말해요", text: "\"상큼하고 가벼운 걸로 주세요\"처럼 맛 하나와 도수 하나만 말하면 충분해요. 바텐더가 몇 가지를 추천해 줘요." },
          { heading: "2. 좋아하는 술이 있으면 덧붙여요", text: "진, 럼, 위스키처럼 좋아하는 베이스 술이 있으면 함께 말해요. 잘 모르면 생략해도 돼요." },
          { heading: "3. 첫 잔은 가볍게 시작해요", text: "피치 피즈, 스푸모니처럼 탄산이 들어간 '편하게 마실 수 있는 칵테일'(10도 이하)로 시작하면 가볍게 마시기 좋아요." },
          { heading: "4. 가격을 확인해요", text: "{name}의 칵테일은 14,000~18,000원이고, 커버차지는 없어요. 자세한 가격은 메뉴 페이지에 있어요." },
        ],
        related: [
          { text: "메뉴·가격 보기", link: "menu.html" },
          { text: "자주 묻는 질문", link: "reviews.html#faq" },
        ],
      },
      {
        slug: "first-whisky",
        title: "위스키가 처음이라면 어떻게 주문할까?",
        summary: "위스키 하이볼(14,000원)처럼 탄산을 섞은 한 잔으로 시작하거나, 좋아하는 맛을 말하고 잔으로 하나씩 맛보세요. {name}의 위스키는 잔 11,000원부터예요.",
        image: "images/guide-whisky-window.jpg",
        imageAlt: "차카타 창가 선반에 늘어선 싱글몰트 위스키 병들",
        published: "2026-11-27",
        updated: "2026-11-27",
        body: [
          { heading: "하이볼로 시작해요", text: "위스키가 처음이라면 탄산을 섞은 위스키 하이볼(14,000원)이 부담이 적어요. 토닉워터, 진저에일, 탄산수 중에서 골라 섞을 수 있어요." },
          { heading: "좋아하는 맛을 말해요", text: "위스키 이름을 몰라도 괜찮아요. 좋아하는 맛을 말하면 직원이 설명과 함께 골라 드려요." },
          { heading: "잔으로 하나씩 맛봐요", text: "싱글몰트, 프렌치, 아메리칸 위스키 24종을 갖췄고, 잔은 11,000~27,000원이에요. 진열장에 있는 위스키 중 메뉴판에 없는 것도 주문할 수 있어요." },
          { heading: "마음에 들면 병으로", text: "마음에 드는 위스키는 대부분 병으로도 주문할 수 있고, 병으로 주문하면 2개월간 보관해 드려요." },
        ],
        related: [
          { text: "메뉴·가격 보기", link: "menu.html" },
          { text: "칵테일 바가 처음이라면 어떻게 주문할까?", link: "guide-how-to-order-cocktail.html" },
        ],
      },
      {
        slug: "low-alcohol-cocktails",
        title: "술이 약해도 마실 수 있는 칵테일은?",
        summary: "{name}에는 10도 이하로 편하게 마실 수 있는 칵테일이 8가지 있어요. 깔루아 밀크처럼 우유가 들어가거나 피치 피즈처럼 탄산이 들어간 칵테일이 가볍게 마시기 좋아요.",
        image: "images/guide_cocktail.jpg", // 사진을 넣으면 예) "images/guide-low-alcohol.jpg"  — 추천 사진: 피치 피즈처럼 가벼운 칵테일 한 잔
        imageAlt: "",
        published: "2026-11-24",
        updated: "2026-11-26",
        body: [
          { heading: "가벼운 칵테일 고르는 법", text: "술의 양에 비해 탄산수나 주스가 많이 들어간 칵테일은 비교적 가볍게 마실 수 있어요. 메뉴에서 '편하게 마실 수 있는 칵테일'(10도 이하)을 찾아보세요." },
          { heading: "10도 이하 칵테일 8가지", text: "깔루아 밀크, 미도리 사워, 블러디 메리, 블루 하와이, 스푸모니, 차이나 블루, 프란젤리코 밀크, 피치 피즈가 있어요. 모두 14,000원이에요." },
          { heading: "논알콜 음료", text: "술을 마시지 않는 분을 위한 논알콜 음료도 있어요. 메뉴 페이지의 논알콜 칸에서 볼 수 있어요." },
          { heading: "주문할 때 한마디", text: "\"가볍게 만들어 주세요\"라고 말하면 바텐더가 도수를 낮춰 만들어 줄 수 있어요." },
        ],
        related: [
          { text: "10도 이하 칵테일 보기", link: "menu.html#menu-1" },
        ],
      },
      {
        slug: "choosing-a-bar",
        title: "2차로 바를 고를 때 무엇을 확인할까?",
        summary: "커버차지, 라스트오더 시간, 예약을 받는지 세 가지를 먼저 확인하세요.",
        image: "images/guide-bar-poster.jpg",
        imageAlt: "차카타 칵테일 포스터와 창가의 위스키 진열대",
        published: "2026-11-24",
        updated: "2026-11-27",
        body: [
          { heading: "커버차지", text: "자리값으로 1인당 따로 받는 금액이에요. {name}는 커버차지가 없어요." },
          { heading: "라스트오더", text: "늦게 이동한다면 마지막 주문 시간을 꼭 확인하세요. {name}의 라스트오더는 마감 1시간 전으로, 월·수·목·일은 00:00, 금·토는 01:00이에요." },
          { heading: "예약 여부", text: "예약을 받는 곳인지 미리 확인하면 헛걸음을 줄일 수 있어요. {name}에서는 예약을 받지 않고, 오시는 순서대로 자리를 안내해요. 오시기 직전에 연락 주시면 자리가 있는지 확인해 드려요. 공간이 작아 6명까지 함께 오실 수 있어요." },
        ],
        related: [
          { text: "자주 묻는 질문", link: "reviews.html#faq" },
          { text: "오시는 길", link: "index.html#location" },
        ],
      },
    ],
  },

  /* =========================================================
     후기·FAQ (reviews.html)
     ========================================================= */

  /* ---------- 후기 ----------
     홈(대표 후기)과 후기·FAQ 페이지(전체 후기)에 함께 쓰여요.
     ⚠ 작성자에게 소개 허락을 받은 실제 후기만 넣어 주세요.
       · text(본문)는 작성자가 쓴 문장 그대로 두세요. 줄일 때는 빠진 곳에 … 을 넣고 excerpt: true 로.
         새 문장을 쓰거나 키워드를 넣으면 실제 후기가 아니게 돼요. (검사에서 막지는 못하니 꼭 지켜 주세요)
       · title(제목)은 매장에서 후기 내용을 요약해 붙이는 말이에요. 후기에 없는 내용은 넣지 마세요.

     title / description   후기 섹션 제목과 소개 글 (홈·후기 페이지 공통)
     homeCount             홈에 보여 줄 대표 후기 개수 (featured: true 인 후기부터, 없으면 앞에서부터)
     categories            카테고리 목록. 후기마다 작은 글씨(혼술, 데이트 등)로 붙어요.
     filter                true 면 후기 페이지 위에 카테고리 버튼(전체/혼술/데이트…)이 생겨요.
                           후기가 적을 때는 false 로 두세요. (후기가 많아지면 true 로)
     titleNote             후기 목록 아래 작은 안내 (제목은 매장에서 붙였다는 표시). 비우면 숨겨요.

     후기 한 개 (items)
       id                  고유 주소 (영어 소문자·숫자·-). reviews.html#review-001 처럼 바로 갈 수 있어요.
       show                공개 여부 (false 면 숨김)
       featured            홈 대표 후기 여부
       category            categories 중 하나
       title               요약 제목 (매장 작성)
       text                후기 원문 또는 발췌 (작성자 작성)
       reviewer            작성자 (김OO 처럼 가려서)
       image / imageAlt    사진(선택)과 사진 설명. 사진이 없으면 글만 보여요.
       source              출처 (네이버 블로그, 네이버 방문자 리뷰, Google 지도 리뷰 등)
       sourceUrl           이 후기 원문 주소 (https://…). 넣으면 후기 칸 어디를 눌러도 이 주소가 새 창으로 열려요.
                           비워 두면 후기는 눌리지 않고 글만 보여요.
       date                작성일 (2026-08 또는 2026-08-15)
       excerpt             일부만 옮겼으면 true ('일부 발췌' 표시)
       permissionConfirmed 작성자에게 게시 허락을 받았으면 true (false 면 공개되지 않아요)

     summary               '후기에서 자주 언급되는 이야기' (선택). 실제 후기에서 반복되는 내용만 직접 적어 주세요.
     externalLinks         다른 곳의 전체 리뷰 페이지. url 이 있는 것만 버튼으로 나와요.
                           "@naverReview" "@googleReview" "@kakaoReview" 는 위 contact 의 링크를 그대로 써요.
                           sources: 이 출처의 후기에 개별 원문 주소가 없으면 '전체 리뷰 보기'로 이 페이지를 연결해요.
  */
  reviews: {
    show: true,
    title: "다녀간 분들의 이야기",
    description: "실제 방문 후기 중 매장 이용에 도움이 되는 내용을 골라 소개해요.",
    homeCount: 3,
    categories: ["혼술", "데이트", "친구와 함께", "음악·분위기", "메뉴·칵테일", "공간·서비스"],
    filter: false, // 카테고리 버튼 안 씀 (후기가 많아지면 true)
    titleNote: "후기 제목은 매장에서 내용을 요약해 붙였고, 본문은 작성자의 글이에요.",
    items: [
      // { id: "review-004", show: true, featured: false, category: "혼술", title: "", text: "", reviewer: "", image: "", imageAlt: "", source: "", sourceUrl: "", date: "", excerpt: false, permissionConfirmed: false },
      {
        id: "review-001",
        show: true,
        featured: true,
        category: "혼술",
        title: "좋은 술, 좋은 분위기, 좋은 사람이 있는 공간.",
        text: "사장님이 워낙 친절하시고 손님 한 명 한 명을 편하게 대해주셔서 혼자 가도 전혀 어색하지 않고, 오히려 마음 편하게 시간을 보내고 올 수 있습니다. 혼술을 좋아하시는 분들이라면 꼭 한 번 방문해 보셨으면 좋겠어요. ❤️❤️",
        reviewer: "coc***",
        image: "images/review1.jpeg",
        imageAlt: "커피콩을 올린 거품 칵테일 한 잔과 감자칩",
        source: "네이버 영수증 리뷰",
        sourceUrl: "https://naver.me/xwo8BdCQ", // 블로그 글 주소를 넣으면 후기를 눌렀을 때 그 글로 가요
        date: "2026-05",
        excerpt: false,
        permissionConfirmed: true,
      },
      {
        id: "review-002",
        show: true,
        featured: true,
        category: "데이트",
        title: "초면일 경우 이미지에 맞춰서 칵테일도 만들어 준다니!",
        text: "합리적인 가격이고, 도수별로 정리되어있고 알러지나 이런것도 미리 확인가능! 짝꿍도 만족해서 자주 갈거에요! 삼성 라이온즈 팬 사장님이라 야구 보러갈때도 자주가요!",
        reviewer: "ps****",
        image: "images/review2.jpeg",
        imageAlt: "바 위에 놓인 발베니 12년 병과 위스키 한 잔",
        source: "네이버 블로그",
        sourceUrl: "https://blog.naver.com/psujinq/224398720738",
        date: "2026-09",
        excerpt: false,
        permissionConfirmed: true,
      },
      {
        id: "review-003",
        show: true,
        featured: true,
        category: "친구와 함께",
        title: "친구와 함께 간 곳인데 가격도 맛도 좋아요!",
        text: "가볍게 한 잔하려고 홍대에 갔다가 발견했는데, 가격도 착하고 맛도 좋음. 사장님 굉장히 친절함 ",
        reviewer: "jac**",
        image: "images/review3.png",
        imageAlt: "자몽 조각과 허브를 올린 붉은 칵테일",
        source: "카카오맵 리뷰",
        sourceUrl: "https://map.kakao.com/?target=other&tab=review&mapuserid=983916384",
        date: "2024-06",
        excerpt: false,
        permissionConfirmed: true,
      },
    ],
    summary: {
      show: false, // 실제 후기에서 반복되는 이야기를 아래 items 에 적고 true 로
      title: "후기에서 자주 언급되는 이야기",
      description: "실제 고객 후기를 바탕으로 매장에서 정리한 내용이에요.",
      items: [
        // "90년대 음악과 분위기",
      ],
    },
    externalLinks: [
      { platform: "네이버 플레이스", label: "네이버 리뷰 보기", url: "@naverReview", sources: ["네이버 방문자 리뷰", "네이버 리뷰", "네이버 플레이스"] },
      { platform: "Google 지도", label: "구글 지도 리뷰 보기", url: "@googleReview", sources: ["Google 지도 리뷰", "구글 지도 리뷰", "Google 리뷰", "구글 리뷰"] },
      { platform: "카카오맵", label: "카카오맵 리뷰 보기", url: "@kakaoReview", sources: ["카카오맵 리뷰", "카카오 리뷰"] },
    ],
  },

  /* ---------- 자주 묻는 질문 ----------
     첫 문장에 바로 답하고, 조건은 뒤에 붙이세요. 앞의 3개는 홈에도 나와요.
  */
  faq: {
    show: true,
    title: "자주 묻는 질문",
    subtitle: "",
    items: [
      { q: "예약할 수 있나요?", a: "예약은 받지 않고 오시는 순서대로 안내해요. 오시기 직전에 연락 주시면 자리가 있는지 확인해 드려요. 금·토요일 밤은 일찍 자리가 찰 수 있어요." },
      { q: "케이크를 가져가도 되나요?", a: "네. 기념일 케이크는 가져와서 드실 수 있어요. 케이크 외 외부 음식은 드실 수 없어요." },
      { q: "콜키지 가능한가요?", a: "주류가 주요 판매 품목인 관계로 콜키지는 불가능해요." },
      { q: "안주를 꼭 주문해야 하나요?", a: "아니요. 안주를 주문하지 않아도 돼요." },
      { q: "혼자 가도 괜찮나요?", a: "물론이에요. 혼자 오시는 분들은 바 좌석에서 바텐더와 이야기하며 많이 즐기세요." },
      { q: "어떤 음악이 나오나요?", a: "보통 바에서 트는 팝송이나 재즈 대신 추억의 90년대 K-POP을 틀어요. 90년대 노래와 옛날 가요를 들으며 칵테일이나 위스키를 마실 수 있어요." },
      { q: "술을 잘 못 마셔도 즐길 수 있나요?", a: "네. 10도 이하로 가볍게 마실 수 있는 칵테일이 8가지 있어요. 깔루아 밀크, 피치 피즈, 스푸모니 등이 있고, 논알콜 음료도 있어요. 다만 논알콜 메뉴만으로는 주문할 수 없어요." },
      { q: "몇 명까지 함께 갈 수 있나요?", a: "6명까지 오실 수 있어요. 공간이 작아 7명 이상 단체는 받지 않아요." },
      { q: "위스키를 병으로 주문하면 보관해 주나요?", a: "네. 병으로 주문한 위스키는 2개월간 보관해 드려요." },
      { q: "주차할 수 있나요?", a: "건물 주차는 어렵고, 근처 공영주차장을 이용해 주세요." },
      { q: "신분증을 확인하나요?", a: "만 19세 미만은 출입할 수 없어 주문 전, 신분증을 확인할 수 있어요." },
    ],
  },

  /* =========================================================
     모든 페이지 공통
     ========================================================= */

  /* ---------- 페이지 맨 아래 안내 띠 ---------- */
  cta: {
    show: true,
    title: "예약 없이 들러 주세요",
    text: "예약은 받지 않아요. 오시기 직전에 연락 주시면 자리를 확인해 드려요.  \n 금·토요일 밤은 일찍 자리가 찰 수 있어요.",
    primaryButton: { text: "길찾기", link: "@map" },
    secondaryButton: { text: "인스타그램", link: "@instagram" },
  },

  /* ---------- 휴대폰 화면 아래 고정 버튼 ----------
     main: true 인 버튼이 빨간색으로 강조돼요. (최대 3개)
  */
  quickBar: {
    show: true,
    items: [
      { label: "메뉴·가격", link: "menu.html" },
      { label: "오시는 길", link: "index.html#location", main: true },
      { label: "인스타그램", link: "@instagram" },
    ],
  },

  /* ---------- 맨 아래 회사 정보 ---------- */
  footer: {
    company: "{name}",
    ceo: "대표 백나연",
    businessNumber: "사업자등록번호 685-21-02046",
    ageNotice: "만 19세 미만 청소년은 출입할 수 없어요.",
    copyright: "© 2026 {name}. All rights reserved.",
  },
};
