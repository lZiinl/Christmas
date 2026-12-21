# 크리스마스 편지

[카드 열기](https://lziinl.github.io/Christmas/)

- 편지 내용과 서명은 `site/index.html`에서 수정합니다. 받는 사람의 실명은 넣지 않았습니다.
- 로컬에서는 `site/index.html`을 브라우저로 엽니다. 외부 스크립트나 서버가 필요 없습니다.
- main 브랜치에 push하면 GitHub Actions에서 site 폴더만 Pages에 배포합니다. 저장소와 사이트는 공개됩니다.
- 음악은 오른쪽 위 버튼을 누르면 브라우저에서 직접 연주합니다. 미디어 파일이나 추적 코드는 사용하지 않습니다.
- 제목 글꼴은 Great Vibes입니다. 배포 조건은 [OFL](site/OFL.txt)에 있습니다.

## 원하는 부분 수정하기

아래 표의 검색어를 해당 파일에서 `Ctrl+F`로 찾으면 됩니다.

| 바꿀 부분 | 파일 | 검색어와 수정 방법 |
| --- | --- | --- |
| 편지 본문 | [index.html](site/index.html) | `id="note"` 아래의 문장을 수정합니다. 새 문단은 `<p>…</p>`, 문단 안의 줄바꿈은 `<br />`로 표시합니다. |
| 보낸 사람 | [index.html](site/index.html) | `조정훈`을 검색해 탭 제목, 봉투 버튼 설명, 봉투 서명, 편지 끝인사를 함께 바꿉니다. |
| 편지지와 글자 | [style.css](site/style.css) | `dialog {`에서 배경색, 글자색, 글자 크기, 줄 간격을 조절합니다. |
| 트리가 올라오는 시간 | [style.css](site/style.css) | `animation: rise`의 첫 값은 재생 시간, 두 번째 값은 봉투를 누른 뒤 기다리는 시간입니다. |
| 트리와 선물 | [tree-and-gifts.webp](site/tree-and-gifts.webp) | 트리와 선물이 한 장에 담긴 정사각형 투명 이미지입니다. 교체하면 [card.js](site/card.js)의 `TREE_LIGHTS`에서 전구 위치도 맞춰 주세요. |
| 전구 반짝임 | [style.css](site/style.css) | `.tree-light`의 너비로 빛의 크기를, `animation: twinkle`의 시간으로 반짝임 주기를 조절합니다. |
| 모바일 배치 | [style.css](site/style.css) | `@media`에서 세로로 긴 화면과 높이가 낮은 화면의 크기와 여백을 따로 조절합니다. |
| 밤하늘과 눈 | [winter.js](site/winter.js) | `SKY_STOPS`는 위에서 아래로 이어지는 색상입니다. `MAX_FLAKES`는 눈송이 수의 상한이고 `SNOW_SPEED`는 낙하 속도입니다. |
| 별 효과 | [card.js](site/card.js) | `SPARK_COUNT`는 별 개수이고 `SPARK_DELAY_MS`는 별이 퍼지기 전 대기 시간입니다. |
| 음악 | [card.js](site/card.js) | `MELODY`에서 음을 바꿉니다. `BEAT_MS`는 한 박자의 길이로, 값을 늘리면 느려집니다. |

예를 들어 눈을 절반 속도로 내리게 하려면 `SNOW_SPEED`를 `0.017`에서 `0.0085`로 바꾸고 저장한 뒤 브라우저를 새로고침하세요.

## 디자인 참고

[Lovepop Celebration](https://www.lovepop.com/products/christmas-tree-celebration-pop-up-card), [Festive Tree](https://www.lovepop.com/products/festive-christmas-tree-pop-up-card), [Oh, Christmas Tree](https://www.lovepop.com/products/oh-christmas-tree-pop-up-card), [Hallmark](https://www.hallmark.com/cards/greeting-cards/festive-tree-3d-pop-up-christmas-card-799XXH3281.html)의 입체 카드에서 트리와 작은 선물을 함께 배치하는 아이디어를 얻었습니다.

[Jacquie Lawson Postbox](https://www.jacquielawson.com/christmas/postbox), [Christmas Lights](https://www.jacquielawson.com/card/christmas-lights-postbox/3562707), [Riven](https://riven.ch/en/news/a-new-award-for-riven), [Christmas Tree](https://experiments.withgoogle.com/christmas-tree)의 디지털 카드와 인터랙션도 참고했습니다. 트리와 선물은 AI로 생성한 이미지를 사용하고, 배경과 조명 효과는 Canvas, SVG, CSS로 구현했습니다.
