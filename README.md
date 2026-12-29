# artjobmap-data

[아트잡맵](https://bit.ly/artjobmap) 공고 자동 수집 저장소입니다. 만든이: 상아팩토리

- 하루 네 번(한국 시간 0시·9시·13시·18시 무렵) GitHub Actions가 아트모아·아르코 잡마켓·아트누리의 접수 중인 문화예술 채용 공고를 모아 `data.json`을 갱신합니다.
- 공개 사이트는 이 `data.json`을 받아 보여 줍니다.
- 공고 원문과 저작권은 각 채널과 게시 기관에 있습니다. 지원 전에 반드시 원문을 확인하세요.

파일
- `collect.js` 수집·분류 규칙 (공개 사이트·PC용과 같은 코드)
- `run.mjs` 실행기
- `.github/workflows/collect.yml` 실행 시간표
