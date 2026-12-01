# ---------- 1단계: 빌드 (Node로 React 정적 파일 생성) ----------
FROM node:22-alpine AS build
WORKDIR /app

# package-lock.json 기준으로 정확히 같은 의존성 설치 (레이어 캐시 활용)
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# CI에서 커밋 SHA를 넘겨 화면 하단에 버전 표시
ARG APP_VERSION=dev
ENV VITE_APP_VERSION=$APP_VERSION
RUN npm run build

# ---------- 2단계: 실행 (nginx가 정적 파일 서빙 + /api 프록시) ----------
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
