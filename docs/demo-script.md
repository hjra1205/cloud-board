# 시연 시나리오 (5분)

> **구성:** 인트로(30초) → k8s 상태(40초) → CRUD(70초) → CI/CD(130초) → 마무리(30초)
> **표기:** 🖱️ = 할 행동, 🗣️ = 할 말, ✂️ = 영상 편집으로 잘라도 되는 대기 구간
> 녹화본은 편집이 가능하니, 기다리는 구간은 잘라서 5분 안에 맞춘다.

---

## 0. 녹화 전 준비 (약 10분, 녹화 안 함)

### 0-1. 환경 점검 — PowerShell
```powershell
cd C:\Users\hjra1\IdeaProjects\cloud-board
kubectl get nodes
```
- `docker-desktop   Ready` 가 아니면 → Docker Desktop 실행 후 1~2분 대기 (안 켜지면 맨 아래 "문제 해결")

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\demo-status.ps1
```
- Pod 5개 `Running`, ArgoCD `Synced / Healthy` 확인

```powershell
git pull
git status
```
- `nothing to commit, working tree clean` 이어야 함 (시연 때 push할 변경만 깔끔하게 보이도록)

### 0-2. 게시판 데이터 정리 — 브라우저 http://localhost
- 테스트로 쓴 글(`qwrqrrf`, `시간 확인` 등) 삭제
- 그럴듯한 글 1~2개만 남겨두기 (예: `첫 글`) → 목록이 비어 보이지 않게

### 0-3. 화면 배치
**브라우저 탭 4개 (이 순서로)**

| 탭 | 주소 | 미리 해둘 것 |
|---|---|---|
| 1 게시판 | http://localhost | 목록 화면 |
| 2 ArgoCD | https://localhost:8443 | 로그인 → `cloud-board` 클릭 → 트리 화면, 왼쪽 메뉴 `←` 로 접기, 트리 도구모음 **화면 맞춤** 아이콘 클릭 |
| 3 GitHub Actions | https://github.com/hjra1205/cloud-board/actions | 로그인 상태 |
| 4 Docker Hub | https://hub.docker.com/r/hyejune/cloud-board-frontend/tags | 로그인 상태 |

**PowerShell**
- 프로젝트 폴더(`cloud-board`)에서, `Ctrl + 휠`로 글꼴 크게, `cls` 로 화면 비우기
- 아래 명령을 **미리 한 번씩 실행**해두면 시연 때 `↑` 키로 바로 불러올 수 있음
  - `powershell -ExecutionPolicy Bypass -File .\scripts\demo-status.ps1 -Section k8s`
  - `powershell -ExecutionPolicy Bypass -File .\scripts\demo-status.ps1 -Section db`

**IDE (IntelliJ 등)**
- `frontend/src/App.jsx` 열고, 부제 문구 줄(`<p className="subtitle">`)이 화면에 보이게 스크롤

### 0-4. 녹화 시작
- 카카오톡·메신저 종료, Windows 알림 끄기 (집중 모드)
- `Win + Shift + R` → 화면 전체 드래그 → **시작**

---

## 장면 1. 인트로 · 아키텍처 (0:00 ~ 0:30)

🖱️ **탭 1(게시판)** 띄운 상태로 시작

🗣️
> "안녕하세요, ○○○입니다. 로컬 Docker Desktop의 쿠버네티스 위에 게시판 서비스를 올리고, CI/CD까지 구성했습니다.
> 구조는 이렇습니다. 프론트엔드는 React를 nginx 컨테이너로 서빙하고, nginx가 `/api` 요청을 Spring Boot 백엔드로 넘깁니다. DB는 MySQL입니다.
> 이 세 개가 각각 독립된 컨테이너와 쿠버네티스 리소스로 배포되어 있습니다.
> 그리고 main 브랜치에 push하면 GitHub Actions가 이미지를 빌드해 Docker Hub에 올리고, 클러스터 안의 ArgoCD가 자동으로 배포합니다."

---

## 장면 2. 쿠버네티스 상태 (0:30 ~ 1:10)

🖱️ **PowerShell**로 전환 → 입력 (또는 `↑`)
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\demo-status.ps1 -Section k8s
```

🖱️ 출력에서 마우스로 각 부분을 가리키며

🗣️
> "먼저 쿠버네티스 상태입니다.
> **backend**와 **frontend**가 각각 별도의 Deployment이고, Pod가 2개씩 떠 있습니다. 이미지는 Docker Hub의 `hyejune/cloud-board` 이미지고, 태그는 커밋 SHA입니다.
> DB는 **StatefulSet**으로 띄웠고, 아래 **PVC**가 Bound 상태라서 Pod가 재시작돼도 데이터가 유지됩니다.
> 프론트엔드 Service는 **LoadBalancer** 타입이라 localhost 80번 포트로 접속합니다."

---

## 장면 3. 게시판 CRUD (1:10 ~ 2:20)

### 3-1. 작성
🖱️ **탭 1(게시판)** → **글쓰기**
🖱️ 입력
- 제목: `시연용 게시글`
- 작성자: `라혜준`
- 내용: `쿠버네티스 위에서 작성한 글입니다.`

🖱️ **등록** → 상세 화면으로 이동

🗣️
> "게시판 기능입니다. 글을 작성하면 바로 상세 화면으로 이동합니다."

### 3-2. 수정
🖱️ **수정** → 제목 끝에 ` (수정)` 추가 → **수정 완료**
🖱️ 작성 시각 옆에 **수정 시각**이 생긴 것 가리키기

🗣️
> "수정하면 수정 시각이 함께 기록됩니다."

### 3-3. 목록 + DB 확인
🖱️ **목록** 클릭 → 방금 글이 맨 위에 있는 것 보여주기
🖱️ **PowerShell**로 전환 → 입력 (또는 `↑`)
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\demo-status.ps1 -Section db
```
🖱️ 표 맨 위 `시연용 게시글 (수정)` 행 가리키기

🗣️
> "실제로 DB에 저장됐는지, MySQL Pod 안에서 직접 조회해 보겠습니다. 방금 수정한 글이 저장되어 있습니다."

### 3-4. 삭제
🖱️ **탭 1(게시판)** → `시연용 게시글 (수정)` 클릭 → **삭제** → 확인창 **확인**
🖱️ 목록에서 사라진 것 보여주기

🗣️
> "삭제하면 목록에서도 사라집니다. 이렇게 목록, 작성, 수정, 삭제가 모두 동작합니다.
> 화면 아래에는 응답한 백엔드 Pod 이름과 배포 버전이 표시되는데, 이건 다음 CI/CD 시연에서 쓰겠습니다."

🖱️ 화면 하단 `frontend 903dc61` / `backend 903dc61 · pod backend-...` 가리키기
*(숫자는 그때 배포된 커밋 SHA. 다를 수 있음)*

---

## 장면 4. CI/CD (2:20 ~ 4:30)

### 4-1. 현재 상태 기억시키기
🖱️ **탭 2(ArgoCD)** → 상단 **SYNC STATUS** 의 `Synced to main (xxxxxxx)` 가리키기

🗣️
> "지금 ArgoCD는 Git main 브랜치와 동기화된 상태이고, 배포 버전은 화면 하단에서 본 것과 같습니다.
> 이제 코드를 수정해서 push해 보겠습니다."

### 4-2. 코드 수정
🖱️ **IDE** → `frontend/src/App.jsx` 부제 문구 변경 → 저장 (`Ctrl + S`)
```
Kubernetes + ArgoCD로 자동 배포되는 게시판
          ↓
CI/CD 시연: push만으로 자동 배포되었습니다!
```

🗣️
> "화면 상단 부제 문구를 바꿔보겠습니다."

### 4-3. commit & push
🖱️ **PowerShell**
```powershell
git add -A
git commit -m "시연: 화면 부제 변경"
git push
```

🗣️
> "main 브랜치에 push합니다. 제가 하는 일은 여기까지입니다."

### 4-4. GitHub Actions
🖱️ **탭 3(Actions)** → 새로고침(`F5`) → 맨 위 `시연: 화면 부제 변경` 실행 클릭

🗣️
> "push하자마자 GitHub Actions 워크플로가 자동으로 시작됐습니다.
> 백엔드와 프론트엔드 이미지를 병렬로 빌드해서 Docker Hub에 push하고,
> 마지막 단계에서 쿠버네티스 매니페스트의 이미지 태그를 이번 커밋 SHA로 바꿔서 다시 커밋합니다."

✂️ 빌드 대기 (약 1분 20초) — 3개 작업이 모두 초록 체크가 될 때까지

🖱️ (선택) **탭 4(Docker Hub)** → 새로고침 → 새 커밋 SHA 태그가 올라온 것 보여주기
🗣️ "Docker Hub에도 새 태그로 이미지가 올라갔습니다."

### 4-5. ArgoCD 자동 배포
🖱️ **탭 2(ArgoCD)** → 상단 **REFRESH** 클릭

🗣️
> "ArgoCD는 1분마다 Git을 확인하는데, 바로 보기 위해 Refresh를 누르겠습니다.
> 매니페스트가 바뀐 걸 감지하고 자동으로 Sync합니다.
> 새 ReplicaSet과 Pod가 생기고, 새 Pod가 준비되면 기존 Pod가 내려가는 롤링 업데이트라서 서비스가 끊기지 않습니다."

🖱️ 트리에서 새 Pod 생성 / 기존 Pod 종료 가리키기

✂️ 롤링 업데이트 대기 (약 1분) — 상단이 `Healthy` / `Synced` 로 돌아올 때까지

🖱️ **SYNC STATUS**의 커밋 SHA가 바뀐 것, `backend` deploy의 `rev` 숫자가 1 오른 것 가리키기

### 4-6. 결과 확인
🖱️ **탭 1(게시판)** → `Ctrl + Shift + R` (강력 새로고침)
🖱️ 바뀐 부제 문구, 하단 버전이 **새 커밋 SHA**로 바뀐 것 가리키기

🗣️
> "게시판에 접속해 보면 부제 문구가 바뀌었고, 하단 버전도 방금 push한 커밋으로 바뀌었습니다.
> 기존 게시글도 그대로 남아 있어서, 배포 중에도 DB 데이터가 유지되는 것을 확인할 수 있습니다."

---

## 장면 5. 마무리 (4:30 ~ 5:00)

🗣️
> "정리하면, 프론트엔드·백엔드·DB를 각각 독립된 컨테이너와 쿠버네티스 리소스로 구성했고,
> main 브랜치에 push하는 것만으로 빌드부터 배포까지 자동으로 이뤄지는 GitOps 파이프라인을 만들었습니다.
> 한계로는 단일 노드 클러스터라 고가용성이 없고, DB 비밀번호를 Git에 평문 Secret으로 둔 점이 있습니다.
> 감사합니다."

🖱️ 녹화 종료

---

## 녹화 후

- 부제 문구를 원래대로 돌리고 싶으면 다시 수정해서 push (한 번 더 자동 배포됨)
- 다음 작업 전에는 항상 `git pull` (CI 봇이 태그 갱신 커밋을 남기므로)

---

## 문제 해결

| 증상 | 해결 |
|---|---|
| Docker Desktop이 `dockerInference ... cannot be accessed` 오류로 안 켜짐 | **Reset 누르지 말고 Quit** → 파일 탐색기 주소창에 `%LOCALAPPDATA%\Docker` → `run` 폴더 이름을 `run.old2` 처럼 변경 → Docker Desktop 다시 실행 |
| `kubectl` 이 `127.0.0.1:6443 ... refused` | Docker Desktop 꺼짐 → 켜고 1~2분 대기 |
| backend Pod가 `0/1` | Spring 기동 중 (30초~1분). 계속이면 `kubectl -n board logs deploy/backend` |
| `git push` 가 `rejected` | 봇 커밋 때문. `git pull --rebase` 후 다시 `git push` |
| Actions에 새 실행이 안 보임 | 1~2분 후 `F5`. 그래도 없으면 Actions → CI/CD → **Run workflow** 로 수동 실행 |
| Actions 실패 (빨간 X) | 실패한 단계 클릭해서 로그 확인. Docker Hub 로그인 실패면 토큰 만료 → 재발급 후 Secret 갱신 |
| ArgoCD가 계속 `Synced` 그대로 | Actions의 마지막 단계(태그 갱신 커밋)가 끝났는지 확인 → ArgoCD **REFRESH** 다시 |
| 게시판 화면이 안 바뀜 | `Ctrl + Shift + R` (캐시 무시 새로고침) |
| ArgoCD 접속 시 "연결이 비공개로 설정되어 있지 않습니다" | **고급 → localhost(안전하지 않음)(으)로 이동**. 링크가 없으면 화면 클릭 후 `thisisunsafe` 타이핑 |
