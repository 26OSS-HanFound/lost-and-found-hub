# HanFound | 한동대학교 분실물 찾기

한동대학교 학생이 물건을 잃어버리거나 주웠을 때 건물과 색상을 단서로 게시물을 찾고, 실카방에 올릴 안내문을 작성할 수 있는 웹 서비스입니다.

[서비스 실행](https://lost-and-found-hub-gamma.vercel.app/) · [팀 저장소](https://github.com/26OSS-HanFound/lost-and-found-hub) · [병합 기록](https://github.com/26OSS-HanFound/lost-and-found-hub/pulls?q=is%3Apr+is%3Amerged)

> 현재 신고 데이터는 브라우저의 localStorage에 저장됩니다. 다른 기기에서 공유 링크를 열면 새 게시물을 찾지 못할 수 있습니다. 시연에는 가상의 물품 정보만 사용해 주세요.

## 주요 기능

| 기능 | 원본에서 달라진 점 |
| --- | --- |
| 분실·습득 신고 | 도시 자유 입력을 캠퍼스 위치 선택과 상세 위치 입력으로 바꿨습니다. |
| 간단한 습득 등록 | 분실 신고는 7단계를 유지하고 습득 등록은 `물건 정보 → 장소와 시간 → 확인 및 등록` 3단계로 줄였습니다. 습득 등록에는 물건 이름, 카테고리, 건물만 필수입니다. 날짜와 시간은 `오늘`·`어제`·`오전`처럼 골라서 입력하고, 기억나지 않으면 `기억 안 남`을 선택할 수 있습니다. |
| 조건 검색 | 등록과 탐색에서 공통 위치 13개(기타 포함)와 색상 17개를 사용합니다. 기존 색상 표기도 부분 일치로 검색합니다. 7단계 상태는 `찾는 중 / 보관 중`과 `주인에게 반환됨` 2개 그룹으로 묶어 필터링합니다. |
| 캠퍼스 지도 | [지도 페이지](https://lost-and-found-hub-gamma.vercel.app/map)에서 건물별 신고 건수를 표시합니다. 핀을 누르면 해당 건물의 글을 확인할 수 있습니다. 분실은 채운 핀, 습득은 테두리 핀으로 구분합니다. 기타 위치는 핀 집계에서 제외합니다. |
| 습득 장소 검색 | Nominatim 검색 결과에서 선택한 위치의 위도와 경도를 저장합니다. 캠퍼스 핀은 건물 ID와 도면 좌표로 표시합니다. |
| 카톡방 공유 | Gemini로 게시물의 공개 정보와 최신 상태를 반영한 초안을 만듭니다. 사용자가 내용을 수정한 뒤 복사해 직접 전송합니다. 신고자 연락처 필드와 게시물 링크는 Gemini 요청에서 제외하고, 응답을 받은 뒤 화면에서 실제 게시물 링크를 붙입니다. 설명에는 개인정보를 적지 마세요. |
| 날짜 표시 | 카드, 상세, 타임라인의 날짜를 `3일 전 · 12월 17일`처럼 상대 시간과 한국식 날짜로 함께 보여줍니다. 올해가 아닌 날짜에는 연도를 붙입니다. |
| 미스터리 물건 안내 | [미스터리 물건 페이지](https://lost-and-found-hub-gamma.vercel.app/mystery-items)에 접고 펼 수 있는 안내를 추가해 무엇을 올리는지, `기타` 카테고리와 무엇이 다른지 설명합니다. |
| 화면 | 한국어 UI로 바꾸고 한동 단일 색(`#01518E`)으로 통일했습니다. 캠퍼스에 필요 없는 반려동물(Pets) 기능은 제거했고, 브라우저에 남아 있던 예전 반려동물 글은 불러올 때 걸러냅니다. |

## 페이지 구성

| 경로 | 화면 |
| --- | --- |
| `/` | 홈, 검색과 신고 시작 |
| `/explore` | 탐색, 건물·색상·상태 필터와 정렬 |
| `/report-lost`, `/report-found` | 분실 신고, 습득 등록 |
| `/item/:id` | 게시물 상세, AI 공유 초안 |
| `/trail/:id` | Missing Trail 타임라인 |
| `/map` | 캠퍼스 지도 |
| `/mystery-items` | 미스터리 물건 |

## 기술 구성

- React 18, Context API, React Router 6, Vite 5
- Tailwind CSS 3, Lucide React, clsx, tailwind-merge
- [Nominatim Search](https://nominatim.org/release-docs/latest/api/Search/) · [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
- [Gemini API](https://ai.google.dev/gemini-api/docs) · Vercel Functions · 선택적 MockAPI 저장

### 구현 메모

- **공통 상수**: 건물·색상·상태 목록을 [`src/constants/`](src/constants)에 두고 등록 폼과 필터가 함께 사용합니다.
- **ID와 이름 함께 저장**: 필터는 바뀌지 않는 건물 ID로 비교합니다. 건물 이름은 원본 화면이 읽는 `city` 필드에도 저장해 기존 화면을 고치지 않고 표시합니다.
- **필터 계산**: 탐색과 지도는 `useMemo`로 신고 목록이나 관련 필터 값이 바뀔 때 목록을 다시 계산하고, 지도는 `reduce`로 게시물을 건물별로 묶습니다.
- **API 키 보호**: Gemini는 브라우저가 아닌 서버 함수 [`api/share-draft.js`](api/share-draft.js)에서만 호출합니다.

## 설치 및 실행

Git과 Node.js 22, npm을 사용할 수 있는 환경을 권장합니다.

```bash
git clone https://github.com/26OSS-HanFound/lost-and-found-hub.git
cd lost-and-found-hub
npm ci
npm run dev
```

[로컬 개발 화면](http://localhost:3000)을 엽니다. 포트가 사용 중이면 터미널에 표시된 주소를 따릅니다. 기본 신고와 탐색에는 Gemini 키가 필요하지 않습니다.

### AI 공유 문구 설정

프로젝트 루트에 `.env.local`을 만들고 아래 빈 값에 본인의 키를 입력한 뒤 개발 서버를 다시 시작합니다.

```dotenv
GEMINI_API_KEY=
```

- `GEMINI_API_KEY`는 서버의 [공유 함수](api/share-draft.js)에서만 읽습니다. 키에 `VITE_` 접두사를 붙이거나 파일을 커밋하지 마세요.
- `GEMINI_MODEL`을 생략하면 `gemini-flash-lite-latest`를 사용합니다.
- `VITE_MOCKAPI_SHARE_DRAFTS_URL`은 선택 사항입니다. 지정하면 초안과 생성 시각이 외부 저장소로 전송될 수 있습니다. 클라이언트에 공개되는 주소이므로 인증 정보를 넣지 마세요.

### 빌드와 배포

```bash
npm run build
npm run preview
```

정적 빌드 결과는 `dist/`에 생성됩니다. 미리보기 서버는 정적 화면 확인용입니다. 공유 API는 `npm run dev` 또는 Vercel에서 확인합니다.

Vercel에서 이 저장소를 가져와 프로젝트 루트, Vite 프리셋, Production 브랜치 `main`을 선택합니다. 해당 프로젝트의 Production 환경에 `GEMINI_API_KEY`를 등록한 뒤 새로 배포합니다. Preview에서도 AI를 시험하려면 해당 환경에 별도 설정이 필요합니다.

> 공유 창에 "서버에 Gemini API 키를 설정해 주세요."가 나오면 서버 함수가 키를 찾지 못한 것입니다. 변수 이름이 정확히 `GEMINI_API_KEY`인지, Production 환경에 체크했는지 확인한 뒤 **Redeploy** 합니다.

## 동작 확인

1. 습득 등록 1단계에서 물건 이름을 비우거나 2단계에서 건물을 선택하지 않으면 입력 안내가 나타나는지 확인합니다.
2. 습득 날짜에서 `기억 안 남`을 고르면 확인 단계에 `습득일 미상`으로 표시되는지 확인합니다.
3. 뉴턴홀에서 주운 검은색 이어폰의 색상을 `Black`으로 정하고 상세 위치와 설명을 비운 채 등록합니다. 새로고침 후에도 같은 글이 남는지 확인합니다.
4. 탐색에서 뉴턴홀과 Black을 선택하고 White로 바꿨을 때 방금 등록한 글이 제외되는지 확인합니다.
5. 날짜를 모르는 글은 카드와 상세 화면에 `습득일 미상`으로 표시되고 전체 기간에서만 검색되는지 확인합니다. 날짜가 있는 글은 `3일 전 · 12월 17일`처럼 날짜가 중복 없이 표시되는지 확인합니다.
6. `/map`에서 뉴턴홀 핀을 눌러 해당 글을 엽니다. 상세 화면에서 공유 초안에 물품명과 올바른 링크가 있는지 확인합니다.
7. `/mystery-items`에서 안내 박스를 눌러 펼치고 접을 수 있는지 확인합니다.

## 한계와 향후 개선

| 구분 | 내용 |
| --- | --- |
| 데이터 저장 | 신고가 각 브라우저의 localStorage에만 저장되어 다른 사람과 공유되지 않습니다. 서버 DB를 연결해야 실제 서비스로 쓸 수 있습니다. |
| 보관 장소 | 물건을 발견한 장소와 현재 보관 중인 장소(학생지원팀, 경비실 등)를 나누어 입력하지 못합니다. 보관 위치 안내를 추가할 예정입니다. |
| 분실 신고 좌표 | 분실 신고는 아직 원본의 고정 좌표를 저장합니다. 지도 핀은 건물 ID로 표시하므로 화면에는 영향이 없지만, 습득 신고처럼 실제 좌표로 정리가 필요합니다. |
| 미스터리 물건 | 습득 등록에서 `미스터리 물건` 카테고리로 등록한 글이 미스터리 물건 페이지에 나타나지 않습니다. 두 화면이 다른 데이터를 사용하므로 연결이 필요합니다. |
| 남은 영어 문구 | 카드의 `Missing Trail: N events`, `N Sightings`, 미스터리 카드의 `Found near` 등 일부 원본 영어 문구를 한국어로 바꿔야 합니다. |
| 지도 범위 | 캠퍼스 도면만 지원합니다. 장소 검색 좌표를 활용해 양덕 등 학교 주변까지 지도를 넓힐 수 있습니다. |

## 20팀 기여 기록

| 팀원 | 담당 | PR 및 커밋 |
| --- | --- | --- |
| 지예주 | 건물·색상 공통 데이터, 등록·검색 필터, 지도 기초 화면, 한국어 UI와 색상 통일, 반려동물 기능 제거, 날짜 표시 개선, 미스터리 물건 안내 | [#1](https://github.com/26OSS-HanFound/lost-and-found-hub/pull/1), [#6](https://github.com/26OSS-HanFound/lost-and-found-hub/pull/6), [#7](https://github.com/26OSS-HanFound/lost-and-found-hub/pull/7), [#9](https://github.com/26OSS-HanFound/lost-and-found-hub/pull/9) |
| 장진 | Nominatim 검색, 캠퍼스 핀과 건물별 목록, 배포, Gemini 공유 초안, 습득 등록 3단계 간소화, PR #9 충돌 해결 및 병합 | [#2](https://github.com/26OSS-HanFound/lost-and-found-hub/pull/2), [#3](https://github.com/26OSS-HanFound/lost-and-found-hub/pull/3), [#4](https://github.com/26OSS-HanFound/lost-and-found-hub/pull/4), [#5](https://github.com/26OSS-HanFound/lost-and-found-hub/pull/5), [#8](https://github.com/26OSS-HanFound/lost-and-found-hub/pull/8), [등록 간소화](https://github.com/26OSS-HanFound/lost-and-found-hub/commit/ce1e008a7ba010a26332c57ce0389515fd913204), [충돌 해결](https://github.com/26OSS-HanFound/lost-and-found-hub/commit/73757a8e321fae16a822c35f41afefe4cb0318df), [#9](https://github.com/26OSS-HanFound/lost-and-found-hub/pull/9) |

## 원본과 라이선스

[Lost & Found Hub](https://github.com/Pradeepkumar0018/lost-and-found-hub)의 신고, 탐색, 이력 관리와 반환 절차를 기반으로 개발했습니다. 원본의 [MIT License](LICENSE)와 저작권 고지를 유지합니다.

Copyright (c) 2026 K PRADEEP KUMAR
