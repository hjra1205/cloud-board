# ---------- 1단계: 빌드 (Gradle + JDK 17) ----------
FROM gradle:8.14.3-jdk17 AS build
WORKDIR /app

# 의존성만 먼저 받아 레이어 캐시 활용 (소스만 바뀌면 이 단계는 재사용)
COPY settings.gradle build.gradle ./
RUN gradle dependencies --no-daemon > /dev/null

COPY src ./src
RUN gradle bootJar --no-daemon -x test

# ---------- 2단계: 실행 (JRE만 포함한 가벼운 이미지) ----------
FROM eclipse-temurin:17-jre
WORKDIR /app

# root가 아닌 전용 사용자로 실행
RUN groupadd --system app && useradd --system --gid app app
COPY --from=build /app/build/libs/app.jar app.jar
USER app

# CI에서 커밋 SHA를 넘겨 이미지에 버전을 새긴다 → /api/info 로 확인
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION

EXPOSE 8080
# 컨테이너 메모리 limit 기준으로 힙 크기 결정
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
