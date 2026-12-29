# meow 🐱

GitLab MR과 Jira 티켓을 지켜보는 데스크톱 고양이 위젯이에요. 항상 화면 맨 위에 떠 있어요.
설정한 GitLab 프로젝트들에 새 MR이 올라오거나 머지되면, 설정한 Jira 필터에 새 티켓이 등록되면 고양이가 반응해요.
무엇을 지켜볼지는 우클릭 → 감시하기에서 체크박스로 골라요.

## 설정

```bash
cp config/config.example.json config/config.json   # 그리고 gitlabHost, projects, jira를 채워요
```

Jira는 `jira.sources`에 지켜볼 곳을 적어요. 저장된 필터는 `filter`에 필터 번호를, 아니면 `jql`에 JQL을 적어요.
`key`는 말풍선 태그에 쓰여요.

```json
"jira": {
  "host": "https://jira.example.com",
  "sources": [{ "key": "QA", "name": "품질테스트 결함", "filter": 12345 }]
}
```

`config/config.json`은 git에 올라가지 않아요. 토큰은 `glab auth login --hostname <host>`로 로그인해 두면
실행 스크립트가 알아서 가져와요.

## 실행

```bash
./scripts/run-windows.sh
```

WSL에서 실행하면 코드를 `%LOCALAPPDATA%\meow`로 복사한 뒤 Windows용 Electron으로 띄워요.
WSL 창은 Windows 앱 위에 항상 떠 있게 할 수 없어서 이렇게 해요.
GitLab 토큰은 `glab`에 저장된 것을 환경변수로만 넘기고, 디스크에는 저장하지 않아요.
Jira 토큰은 개인 액세스 토큰(`JIRA_PERSONAL_TOKEN`)을 같은 방식으로 넘겨요. 환경변수에 없으면 `~/.bashrc`에서 찾아요.

- 첫 실행 때 Windows 쪽에 Electron을 설치해요(`npm install`).
- 코드를 고친 뒤 다시 실행하면 기존 창을 닫고 새로 띄워요.
- `MEOW_DEBUG=1 ./scripts/run-windows.sh`로 실행하면 창 이동 로그를 `%APPDATA%\meow\meow.log`에 남겨요.

### 로그인할 때 자동 실행

```bash
./scripts/autostart.sh on    # 켜기
./scripts/autostart.sh off   # 끄기
```

Windows 시작프로그램 폴더에 `meow.vbs`를 만들어요. 로그인하면 창 없이 WSL을 거쳐 `run-windows.sh`를 실행해요.
저장소 폴더를 옮겼다면 `on`을 다시 실행해 주세요.
고양이 창이 뜨지 않으면 세 번까지 다시 시도하고, 마지막 로그인 때의 결과는 WSL의 `~/.meow-autostart.log`에 남겨요.
Windows가 다른 시작프로그램을 먼저 실행하면 몇 분 늦게 뜰 수 있어요.

## 사용법

| 동작 | 결과 |
| --- | --- |
| 클릭 | 쓰다듬기 (하트) |
| 드래그 | 옮기기 (꼬리펑, 마징가귀) |
| 우클릭 | 메뉴: MR 목록·Jira 필터 열기, 감시하기, 캐릭터 변경, MR 말풍선 변경(생선·참치캔·택배 상자·털실), 털실 색깔 바꾸기, 테스트 반응, 위치 초기화, 종료 |
| 우클릭 → 감시하기 | GitLab MR, Jira 필터별로 켜고 끄기. 다시 켜면 꺼져 있던 동안의 변화는 알리지 않아요 |
| 우클릭 → 캐릭터 → 랜덤 | 바로 한 번, 그 뒤로 8~12분마다 다른 고양이로 서서히 변신 (커서를 올렸거나 반응 중이면 끝난 뒤에). 다시 누르면 바로 또 변신하고, 고양이를 직접 고르면 꺼짐 |
| 우클릭 → 캐릭터 → 코숏 / 품종 | 고양이 직접 고르기 |
| 우클릭 → 테스트 → 랜덤 고앵 | 15초마다 변신. 다시 누르면 꺼지고 원래 캐릭터 설정으로 돌아감 |
| 우클릭 → 종료 | 손을 흔들고 구멍으로 뛰어든 뒤 종료 (한 번 더 누르면 바로 종료) |
| 고양이나 말풍선에 커서 올리기 | 고양이가 가만히 있기 (자던 중이면 계속 자고, 걷던 중이면 멈췄다가 커서를 치우면 다시 걷기) |
| 말풍선의 MR·티켓 줄 클릭 | 해당 MR이나 티켓을 열고 그 줄 지우기 |
| 말풍선의 MR 줄 우클릭 | 링크는 열지 않고 그 줄만 지우기 |
| 리본 색 | 🟢 정상 / 🔴 GitLab이나 Jira 오류 / ⚪ 첫 조회 전 (고양이에 마우스를 올리면 상세 정보) |

## 구조

```
config/config.example.json   GitLab 주소, 조회 주기, 대상 프로젝트, Jira 주소와 필터
                             (덮어쓰려면 같은 폴더에 config.json을 만들어요. git에는 올라가지 않아요.)
assets/                      트레이 아이콘
scripts/run-windows.sh       WSL에서 Windows로 복사하고 실행
scripts/autostart.sh         Windows 로그인 시 자동 실행 켜기/끄기
src/main/main.js             Electron 메인 프로세스: 창, 트레이/메뉴, GitLab·Jira 조회, 드래그와 걷기 이동
src/main/preload.js          메인과 화면 사이 IPC 연결
src/characters.js            캐릭터 목록: 메뉴 이름, 색, 무늬, 비율, 고양이 모양 말풍선 색
src/renderer/rig.js          고양이 그리기: 포즈 파라미터를 SVG로 바꿔요.
src/renderer/bubbles.js      MR 말풍선 그리기: 생선, 참치캔, 택배 상자, 털실
src/renderer/yarn.*          털실 색깔 설정창
src/renderer/app.js          고양이 행동: 포즈 보간, 자세 전이 그래프, 걷기, MR 반응, 말풍선
src/renderer/style.css       말풍선과 효과(Zzz, 하트, 색종이) 스타일
```

## 캐릭터 추가

`src/characters.js`의 `CHARACTERS`에 항목을 하나 추가하면 돼요. 우클릭 메뉴, 고양이, 커서를 올리면 뜨는
고양이 모양 말풍선이 모두 이 항목을 보고 만들어져요. 말풍선 색은 고양이 색을 따라가고, 다르게 하고 싶으면 `tip`에 적어요(올블랙의 흰 글자처럼).
메뉴에서는 코숏에 들어가고, `breed: true`를 적으면 품종에 들어가요.

```js
allgray: {
  name: '올그레이',
  colors: { ...WHITE, fur: '#9aa0a6', muzzle: '#b4b9be' },
  look: SLENDER,
},
```

## MR 감지 방식

1분마다 프로젝트별로 열린 MR과 최근 머지된 MR을 조회해요.
처음 보는 iid가 나오면 이벤트로 처리해요. 첫 실행 때는 현재 목록을 기준값으로 저장만 하고
알림은 보내지 않아요. 확인한 iid는 `%APPDATA%\meow\mr-state.json`에 저장돼요.

## Jira 티켓 감지 방식

조회 주기마다 필터별로 가장 최근에 만들어진 티켓 50개를 조회해요. 처음 보는 키가 나오면 새 티켓으로 알려요.
MR처럼 첫 조회는 기준값으로만 저장하고, 확인한 키도 같은 `mr-state.json`에 저장돼요.
상태만 바뀐 티켓은 다시 알리지 않아요.
