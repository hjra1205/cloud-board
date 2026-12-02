# 시연용: k8s / DB / ArgoCD / 배포 버전 상태를 한 번에 보여준다.
# 실행: .\scripts\demo-status.ps1            (전체)
#       .\scripts\demo-status.ps1 -Section db (DB만)
param(
    [ValidateSet('all', 'k8s', 'db', 'argocd', 'version')]
    [string]$Section = 'all'
)

# kubectl/mysql 출력의 한글이 깨지지 않도록 콘솔을 UTF-8로
[Console]::OutputEncoding = [Text.Encoding]::UTF8

function Show-Title($text) {
    Write-Host ""
    Write-Host "===== $text =====" -ForegroundColor Cyan
}

if ($Section -in 'all', 'k8s') {
    Show-Title "Kubernetes 리소스 (namespace: board)"
    # 터미널 폭이 좁아도 줄이 꺾이지 않도록 필요한 열만 출력
    kubectl -n board get deploy,statefulset `
        -o custom-columns='NAME:.metadata.name,KIND:.kind,READY:.status.readyReplicas,DESIRED:.spec.replicas,IMAGE:.spec.template.spec.containers[0].image'
    Write-Host ""
    kubectl -n board get pods
    Write-Host ""
    kubectl -n board get svc
    Write-Host ""
    kubectl -n board get pvc -o custom-columns='NAME:.metadata.name,STATUS:.status.phase,CAPACITY:.status.capacity.storage,STORAGECLASS:.spec.storageClassName'
}

if ($Section -in 'all', 'db') {
    Show-Title "MySQL 데이터 (mysql-0 Pod 안에서 직접 조회)"
    # 비밀번호는 Pod 안의 환경변수(Secret에서 주입)를 사용 → 화면에 노출되지 않음
    "SELECT id, title, author, created_at, updated_at FROM post ORDER BY id DESC;" |
        kubectl -n board exec -i mysql-0 -- sh -c 'MYSQL_PWD=$MYSQL_PASSWORD mysql -u$MYSQL_USER $MYSQL_DATABASE --default-character-set=utf8mb4 -t'
}

if ($Section -in 'all', 'argocd') {
    Show-Title "ArgoCD Application"
    kubectl -n argocd get application cloud-board `
        -o custom-columns='NAME:.metadata.name,SYNC:.status.sync.status,HEALTH:.status.health.status,REVISION:.status.sync.revision'
}

if ($Section -in 'all', 'version') {
    Show-Title "현재 배포된 이미지 / 버전"
    kubectl -n board get deploy -o custom-columns='DEPLOYMENT:.metadata.name,IMAGE:.spec.template.spec.containers[0].image'
    Write-Host ""
    Write-Host "GET http://localhost/api/info -> " -NoNewline
    curl.exe -s http://localhost/api/info
    Write-Host ""
}
