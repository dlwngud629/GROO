# 운영 안정성 우선: Alpine 대신 Debian/Ubuntu 계열 권장
FROM eclipse-temurin:17-jre-jammy

WORKDIR /app
COPY app.jar app.jar

# (선택) 문서용 포트 표기. 기능적으로 필수는 아님
EXPOSE 8080

ENTRYPOINT ["java", "-Xmx1024m", "-jar", "app.jar"]
