FROM eclipse-temurin:17-jre-jammy

WORKDIR /app
COPY app.jar app.jar

# 배치 로그/시간 관련 이슈 예방(선택)
ENV TZ=Asia/Seoul

EXPOSE 8081

ENTRYPOINT ["java", "-Xms512m", "-Xmx1536m", "-jar", "app.jar"]
