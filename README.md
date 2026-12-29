# 밤서랍

꿈을 넣어 두는 나만의 비밀 서랍. `site/`는 화면, `netlify/functions/scene.mjs`는 AI 장면 그리기 서버입니다.

Netlify에서 이 저장소를 연결하면 바로 배포됩니다. AI 열쇠는 Netlify AI Gateway가 자동으로 넣어주므로 따로 넣지 않습니다.

그리기 횟수는 Netlify 환경 변수로 바꿀 수 있습니다.

| 이름 | 뜻 | 기본값 |
| --- | --- | --- |
| `PER_PERSON_A_DAY` | 한 사람이 하루에 | 3 |
| `PER_DAY` | 전체가 하루에 | 12 |
| `PER_MONTH` | 전체가 한 달에 | 30 |

워드마크 글꼴: 한국전기안전공사 전기안전체
