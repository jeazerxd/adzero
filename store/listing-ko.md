# AdZero — 스토어 등록 정보 (한국어)

각 블록을 Chrome 웹 스토어 개발자 대시보드 / Microsoft Partner Center의 해당 필드에 복사하세요.

---

## 제목 (스토어 이름)

```
AdZero – YouTube와 웹 광고 차단
```

> 스토어 제목은 manifest의 `name`(`__MSG_ext_name__` → `_locales/ko/messages.json`)에서 가져오며, 사람들이 실제로 검색하는 표현으로 작성되었습니다. 툴바에는 짧은 이름 `AdZero`(`short_name`)가 표시됩니다. 변경하려면 `tools/locales/ko.json` → `ext_name`을 수정한 뒤 `node tools/build-locales.mjs`를 실행하세요.

## 간단한 설명 (최대 132자)

```
YouTube와 모든 사이트에서 쓰는 무료 광고 차단. 광고, 추적기, 쿠키 팝업을 차단하고 스폰서를 건너뛰며 싫어요 수를 보여줘요. 데이터는 저장하지 않아요.
```

(89자. manifest의 `ext_desc`와 같으며 스토어는 이 값을 사용합니다.)

## 카테고리

- **Chrome Web Store:** Privacy & Security
- **Edge Add-ons:** Productivity

## 이미지 (이 순서로 업로드)

| # | 파일 | 이 순서인 이유 |
|---|---|---|
| 1 | `images/screenshot-1-youtube-ko.png` | 가장 많이 찾는 기능: 광고 없는 YouTube. 첫 번째 이미지가 가장 주목받습니다. |
| 2 | `images/screenshot-2-popup-ko.png` | 모든 사이트에서 광고·추적기 차단, 실시간 카운터 |
| 3 | `images/screenshot-3-cookies-ko.png` | 쿠키 배너 자동 거부 (대부분의 경쟁 제품에는 없음) |
| 4 | `images/screenshot-4-report-ko.png` | 월간 리포트 |
| 5 | `images/screenshot-5-options-ko.png` | 테마, 14개 언어, 집중 모드 |
| 작은 프로모션 타일 | `images/promo-small-440x280-ko.png` | 스토어 목록에 표시되는 카드 |
| 마키 배너 | `images/promo-marquee-1400x560-ko.png` | 확장 프로그램이 추천될 때 사용 |

이미지 다시 만들기: `node tools/store-assets.mjs --lang ko`

---

## 자세한 설명

```
AdZero는 무료이면서 가벼운 유튜브(YouTube) 광고 차단 확장 프로그램으로, 모든 웹사이트의 광고도 차단합니다. 광고, 사이트를 옮겨 다니며 나를 따라다니는 추적기, 쿠키 동의 팝업을 차단하고, YouTube에서는 동영상 광고를 숨기고 스폰서 구간을 건너뛰며 숨겨진 싫어요 수를 다시 보여줍니다. 계정 필요 없음, 데이터 수집 없음, "Premium으로 업그레이드" 팝업 없음.

▶️ YOUTUBE 광고 차단
• 동영상 광고를 자동으로 음소거하고 숨기고 건너뜁니다
• 홈, 검색 결과, 추천 영상에 있는 광고 카드를 없애며 빈 공간도 남기지 않습니다
• "YouTube에서는 광고 차단기가 허용되지 않습니다" 경고를 숨깁니다
• 스폰서 건너뛰기: 동영상 속 스폰서 구간, 자체 홍보, "구독 잊지 마세요" 같은 안내를 건너뛰며 "실행 취소" 버튼도 제공합니다. SponsorBlock 커뮤니티 데이터를 사용합니다. 기본값은 꺼짐
• 싫어요 수: YouTube가 숨기는 싫어요 수를 보여줍니다 (Return YouTube Dislike 추정치)
• 집중 모드: Shorts, 댓글, 동영상 끝 추천, 홈 피드 전체를 숨길 수 있어요 — 내가 고른 것만

🛡️ 모든 사이트에서 광고와 추적기 차단
• 수백만 명이 신뢰하는 EasyList와 EasyPrivacy 필터 목록에 AdZero 자체 규칙을 더해 사용합니다
• 필터 목록은 매주 자동으로 업데이트되며 확장 프로그램 업데이트를 기다릴 필요가 없습니다
• 광고 영역을 숨기고 남은 빈 공간도 정리합니다
• Google Analytics, Facebook Pixel, Yandex Metrica 같은 추적 스크립트를 막습니다
• 브라우저에 내장된 빠른 차단 엔진(Manifest V3)을 사용해 페이지가 더 빨리 열리고 데이터도 덜 씁니다

🍪 쿠키 팝업 차단
• OneTrust, Cookiebot, Didomi, Usercentrics 등 40개가 넘는 동의 도구에서 "거부"를 자동으로 클릭합니다
• "동의"만 있는 배너는 아무것도 동의하지 않고 숨깁니다. AdZero는 절대 나 대신 동의하지 않습니다

🎯 내가 직접 조절
• "요소 숨기기": 페이지에서 거슬리는 것을 클릭하면 영구적으로 사라집니다
• 사이트별로 AdZero를 1시간 또는 항상 일시정지할 수 있고, 사이트가 깨져 보이면 "사이트가 이상해요?"로 한 번에 해결할 수 있습니다
• 실시간 카운터: 오늘, 이 페이지, 전체 차단 수와 광고를 보지 않아 아낀 시간
• 공유할 수 있는 월간 리포트
• 다크, 라이트, 시스템 테마와 네 가지 강조 색상
• 설정 내보내기/가져오기 또는 Chrome 계정으로 동기화
• 14개 언어: 한국어, English, Türkçe, Español, Português, Français, Deutsch, Italiano, Русский, العربية, हिन्दी, Bahasa Indonesia, 日本語, 简体中文

🔒 개인정보 보호 우선
• AdZero는 개인정보를 전혀 수집하지 않습니다: 계정 없음, 분석 없음, 원격 측정 없음
• 설정과 카운터는 내 브라우저, 내 기기에만 저장됩니다
• "허용 가능한 광고"를 보여주는 대가로 광고 회사에서 돈을 받지 않습니다
• 스폰서 구간 조회 시 SponsorBlock에는 4자리 해시 접두사만 보내며, 동영상 ID는 절대 보내지 않습니다

❓ 자주 묻는 질문
YouTube 광고는 어떻게 차단하나요?
AdZero를 설치하기만 하면 됩니다. YouTube 동영상 광고가 자동으로 숨겨지고 건너뛰어집니다.

왜 어떤 동영상은 여전히 몇 초 기다려야 하나요?
YouTube는 이제 광고 길이를 자체 서버에서 강제하며, 광고를 건너뛰면 동영상을 잠시 붙잡아 둘 수 있습니다. 그동안 AdZero는 광고와 소리를 재생하는 대신 "광고를 숨겼어요" 화면을 보여줍니다. 광고가 없는 동영상은 평소 속도로 열립니다.

Edge, Brave, Opera에서도 작동하나요?
네. Chrome과 다른 Chromium 기반 브라우저에서 작동합니다.

무료인가요?
네, 완전히 무료입니다. 마음에 드신다면 메뉴에서 개발자에게 커피 한 잔 사주실 수 있어요 ☕

사이트가 깨지면 어떻게 하나요?
메뉴에서 "사이트가 이상해요?"를 클릭하세요. AdZero가 그 사이트에서 1시간 동안 일시정지하고 페이지를 새로고침합니다.

ℹ️ 알아 두면 좋은 점
• YouTube는 광고 시스템을 자주 바꿉니다. 광고가 뚫리더라도 대개 곧 업데이트로 해결됩니다
• 싫어요 수는 Return YouTube Dislike 프로젝트의 추정치입니다
• "아낀 시간"은 추정치입니다 (YouTube 광고 1개당 약 15초 + 건너뛴 스폰서 시간)
• 스폰서 데이터 © SponsorBlock 기여자, CC BY-NC-SA 4.0. 필터 목록 제작: EasyList 작성자 (easylist.to, GPLv3 / CC BY-SA 3.0)
• YouTube는 Google LLC의 상표입니다. AdZero는 YouTube 또는 Google과 제휴 관계가 없으며 이들의 보증을 받지 않았습니다.
```

---

## 개인정보 보호 탭과 권한 사유

심사팀은 이 필드들을 영어로 검토합니다. `listing-en.md`의 **Privacy tab** 섹션을 그대로 사용하세요.

---

## Edge Add-ons 추가 항목

- **검색어** (최대 7개, 각 30자 이하, 총 21단어 이하):
  `광고 차단`, `유튜브 광고 차단`, `애드블록`, `youtube 광고 차단`, `광고 차단 확장 프로그램`, `유튜브 광고 건너뛰기`, `쿠키 팝업 차단`
