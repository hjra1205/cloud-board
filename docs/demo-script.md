# 시연 대본 (5분)

> 순서: 아키텍처 → k8s/DB 상태 → CRUD → CI/CD → 마무리
> 영상으로 녹화한다면 CI/CD에서 기다리는 구간(빌드·동기화)은 편집으로 줄인다.

---

## 0. 사전 준비 (녹화 전)

### 환경
- [ ] Docker Desktop 실행 → `kubectl get nodes` 에서 `docker-desktop  Ready`
- [ ] 전체 상태 확인: `powershell -ExecutionPolicy Bypass -File .\scripts\demo-status.ps1`
  - Pod 5개 Running, ArgoCD `Synced / Healthy`
- [ ] 시연 중에 쓸 글 말고 테스트 글은 정리 (목록이 깔끔하게)

### 화면 배치
- **브라우저 탭 4개** (순서대로)
  1. 게시판 — http://localhost
  2. ArgoCD — https://localhost:8443 (미리 `admin` 로그인)
  3. GitHub Actions — https://github.com/hjra1205/cloud-board/actions
  4. Docker Hub — https://hub.docker.com/u/hyejune
- **터미널** 1개: `C:\Users\hjra1\IdeaProjects\cloud-board` 에서 시작, 글꼴 크게(Ctrl + 휠)
- **IDE**: `frontend/src/App.jsx` 열어두기 (CI/CD 때 문구 수정용)

### 녹화 도구
- Windows 11 **캡처 도구**: `Win + Shift + R` → 영역 선택 → 녹화 (화면 전체/여러 창 전환 가능)
- 또는 OBS Studio

### ArgoCD 초기 비밀번호 확인 (처음 1번)
```powershell
kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath='{.data.password}' | % { [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($_)) }
```

---

## 1. 아키텍처 소개 (0:00 ~ 0:30)

> "로컬 Docker Desktop의 Kubernetes 위에 프론트엔드, 백엔드, DB를 각각 독립된 서비스로 올렸습니다.
> 프론트는 React를 nginx로 서빙하고, nginx가 `/api` 요청을 백엔드 Spring Boot로 넘깁니다.
> DB는 MySQL StatefulSet이고 PVC로 데이터를 보존합니다.
> main 브랜치에 push하면 GitHub Actions가 이미지를 빌드해 Docker Hub에 올리고,
> 클러스터 안의 ArgoCD가 Git 변경을 감지해 자동으로 배포합니다."

(보고서의 아키텍처 그림을 띄워두고 설명)

---

## 2. Kubernetes / DB 상태 (0:30 ~ 1:15)

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\demo-status.ps1 -Section k8s
```

짚을 포인트:
- `deployment/frontend`, `deployment/backend` 가 **서로 다른 Deployment** (각 2개 Pod)
- `statefulset/mysql` + `pvc/data-mysql-0` (Bound) → Pod가 재시작돼도 데이터 유지
- `service/frontend` 가 LoadBalancer → `localhost:80`

---

## 3. 게시판 CRUD (1:15 ~ 2:30)

브라우저 탭 1 (http://localhost)

1. **목록** 보여주기
2. **글쓰기** → 제목 `시연용 게시글`, 작성자 이름, 내용 입력 → 등록
3. 상세 화면에서 **수정** → 제목 끝에 `(수정)` 추가 → 수정 완료 (수정 시각 표시 확인)
4. 터미널에서 **DB에 실제로 저장됐는지** 확인:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\scripts\demo-status.ps1 -Section db
   ```
5. 브라우저로 돌아가 **삭제** → 확인 → 목록에서 사라짐
6. (선택) DB 다시 조회해서 행이 없어진 것 확인

> 화면 하단의 `pod backend-xxxx` 는 응답한 백엔드 Pod 이름. 새로고침하면 바뀌기도 함 → 2개 Pod가 부하를 나눠 받는 중

---

## 4. CI/CD (2:30 ~ 4:30)

### 4-1. 현재 버전 확인
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\demo-status.ps1 -Section version
```
→ 이미지 태그와 `/api/info` 의 version이 **현재 커밋 SHA** 인 것 확인. 게시판 화면 하단에도 같은 값.

### 4-2. 코드 수정 후 push
`frontend/src/App.jsx` 의 부제 문구를 바꾼다. 예:
```
Kubernetes + ArgoCD로 자동 배포되는 게시판  →  14주차 시연: CI/CD 자동 배포 확인
```
```powershell
git add -A
git commit -m "시연: 화면 부제 변경"
git push
```

### 4-3. GitHub Actions (탭 3)
- 방금 커밋으로 **CI/CD 워크플로가 자동 실행**된 것 확인
- `Build & Push (backend)`, `Build & Push (frontend)` 병렬 → `k8s 매니페스트 이미지 태그 갱신`
- 끝나면 봇이 `deploy: 이미지 태그를 xxxxxxx(으)로 갱신 [skip ci]` 커밋을 남김
- (탭 4) Docker Hub에 새 태그가 올라간 것 확인

### 4-4. ArgoCD (탭 2)
- 기다리지 말고 **REFRESH** 클릭 → `OutOfSync` → 자동 Sync 시작
- 리소스 트리에서 새 ReplicaSet/Pod가 생기고 기존 Pod가 내려가는 **롤링 업데이트** 보여주기
- (터미널로 보고 싶으면) `kubectl -n board get pods -w` (Ctrl+C로 종료)

### 4-5. 결과 확인
- 게시판 새로고침 → **부제 문구 변경**, 하단 버전이 **새 커밋 SHA**
- 3번에서 남긴 글/기존 글이 그대로 → 배포해도 DB 데이터 유지

> 소요 시간: 빌드 약 1분 + ArgoCD 감지 최대 약 70초(REFRESH 누르면 즉시) + 롤링 업데이트 약 1분

---

## 5. 마무리 (4:30 ~ 5:00)

> "정리하면, 프론트·백엔드·DB를 각각 독립된 컨테이너와 Deployment로 구성했고,
> main에 push하는 것만으로 빌드부터 배포까지 자동으로 이뤄지는 GitOps 파이프라인을 만들었습니다.
> 제한사항으로는 단일 노드 클러스터라 고가용성이 없고, DB 비밀번호를 Git에 평문 Secret으로 둔 점이 있습니다."

---

## 문제가 생겼을 때

| 증상 | 해결 |
|---|---|
| Docker Desktop이 `dockerInference ... cannot be accessed` 오류로 안 켜짐 | **Reset 누르지 말고 Quit** → `%LOCALAPPDATA%\Docker\run` 폴더 이름을 `run.stale2` 등으로 변경 → Docker 다시 실행 |
| `kubectl` 이 `127.0.0.1:6443 refused` | Docker Desktop이 꺼져 있음 → 켜고 1~2분 대기 |
| backend Pod가 `0/1` | Spring 기동 중 (30초~1분). 계속이면 `kubectl -n board logs deploy/backend` |
| ArgoCD가 바뀐 걸 안 가져감 | ArgoCD 화면에서 REFRESH, 또는 `kubectl -n argocd annotate application cloud-board argocd.argoproj.io/refresh=hard --overwrite` |
| Actions가 실패 | Actions 화면에서 실패한 단계 로그 확인 (Docker Hub 토큰 만료 등) |
| 게시판 화면이 안 바뀜 | 브라우저 강력 새로고침 `Ctrl + Shift + R` |
