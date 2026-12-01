# 🏗️ 피클 오피스 (Pickle Office)

선명님 전용 모바일 워크스페이스 대시보드입니다. 하루에 챙길 일을 4개 파트로 나눠 한 화면에 보여줍니다.

| 파트 | 내용 |
| --- | --- |
| 🍙 제주또시랑 | 스마트플레이스·리뷰·인스타그램 콘텐츠 |
| 🎬 유튜브·클립 | `오늘의 국방` 쇼츠, `단단한 아침`, 네이버 클립 수익화 |
| ☕ 기프티콘·포인트 | 이벤트 응모 현황, 발표일 확인, 네이버페이 포인트 |
| 📋 할 일·정리 | 결정 대기·보류 중인 정리 작업 |

## 구성

```
index.html          화면 구조
style.css           크림/베이지 톤 디자인 (모바일 우선)
app.js              data.json을 읽어 렌더링
data.json           ← 이 파일만 갱신하면 대시보드가 최신 상태가 됩니다
assets/office-map.png  오피스 맵 일러스트
```

## 데이터 갱신 방법

`data.json`만 수정해서 커밋·푸시하면 됩니다. `index.html`은 캐시를 피해 `data.json`을 매번 새로 읽습니다.

- `dateLabel`, `updatedLabel` : 상단·하단에 표시되는 날짜
- `headline` : 히어로 제목 (`N개 파트` 부분이 자동으로 노란 형광 표시)
- `badges[]` : 시간 뱃지 — `state`는 `tomorrow`(노랑) / `wait`(보라) / 기본(빨강)
- `parts[]` : 4개 파트
  - `status` : `완료` `진행` `대기` `예정` `보류` 중 하나
  - `pin` : 오피스 맵 위 핀 위치 (`x`, `y` 는 %)
  - `log[]` : 진행 내역 타임라인

## 공개 범위

이 저장소는 **Public**입니다. 업무 요약·일정·진행 상태만 담고, 연락처·이메일·계정 ID·비밀번호·결제 상세·제3자 개인정보는 넣지 않습니다.

## GitHub Pages 켜기

저장소 → **Settings → Pages → Build and deployment**
- Source: `Deploy from a branch`
- Branch: `main` / folder: `/ (root)` → **Save**

잠시 뒤 `https://orbia12345-sys.github.io/pickle-office/` 에서 열립니다.
