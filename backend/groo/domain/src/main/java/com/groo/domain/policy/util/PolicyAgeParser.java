package com.groo.domain.policy.util;

import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * [정책 연령 추출기]
 * 텍스트 분석 및 생애주기 코드를 기반으로 minAge, maxAge를 추출합니다.
 */
public class PolicyAgeParser {

    private PolicyAgeParser() {
    }

    // 정규표현식 패턴 (예: "만 6세 ~ 12세", "65세 이상")
    private static final Pattern RANGE_PATTERN = Pattern.compile("(\\d+)세?\\s*[~-]\\s*(\\d+)세?");
    private static final Pattern OVER_PATTERN = Pattern.compile("(\\d+)세?\\s*이상");
    private static final Pattern UNDER_PATTERN = Pattern.compile("(\\d+)세?\\s*(이하|미만)");

    // 생애주기 코드 매핑 테이블
    private static final Map<String, AgeRange> LIFE_CYCLE_MAP = new HashMap<>();

    static {
        LIFE_CYCLE_MAP.put("001", new AgeRange(0, 6)); // 영유아
        LIFE_CYCLE_MAP.put("002", new AgeRange(7, 12)); // 아동
        LIFE_CYCLE_MAP.put("003", new AgeRange(13, 18)); // 청소년
        LIFE_CYCLE_MAP.put("004", new AgeRange(19, 34)); // 청년
        LIFE_CYCLE_MAP.put("005", new AgeRange(35, 64)); // 중장년
        LIFE_CYCLE_MAP.put("006", new AgeRange(65, 150));// 노년
        LIFE_CYCLE_MAP.put("007", new AgeRange(0, 1)); // 임신·출산 (신생아 위주)
    }

    public record AgeRange(int minAge, int maxAge) {
    }

    /**
     * 생애주기 코드로 연령 범위 반환
     */
    public static AgeRange mapByLifeCycle(String code) {
        return LIFE_CYCLE_MAP.get(code);
    }

    /**
     * 텍스트 파싱으로 연령 범위 추출
     */
    public static AgeRange parse(String text) {
        if (text == null || text.isBlank()) {
            return null;
        }

        // 1. 범위 패턴 (~, -)
        Matcher rangeMatcher = RANGE_PATTERN.matcher(text);
        if (rangeMatcher.find()) {
            int min = Integer.parseInt(rangeMatcher.group(1));
            int max = Integer.parseInt(rangeMatcher.group(2));
            return new AgeRange(min, max);
        }

        // 2. 이상 패턴
        Matcher overMatcher = OVER_PATTERN.matcher(text);
        if (overMatcher.find()) {
            int min = Integer.parseInt(overMatcher.group(1));
            return new AgeRange(min, 150); // 150세를 상한으로 가정
        }

        // 3. 이하/미만 패턴
        Matcher underMatcher = UNDER_PATTERN.matcher(text);
        if (underMatcher.find()) {
            int max = Integer.parseInt(underMatcher.group(1));
            String type = underMatcher.group(2);
            if ("미만".equals(type)) {
                max--;
            }
            return new AgeRange(0, max);
        }

        // 4. 키워드 기반 매핑 (Regex가 실패했을 때 보조 수단)
        if (text.contains("임신") || text.contains("출산") || text.contains("산모")) {
            return LIFE_CYCLE_MAP.get("007"); // 0~1세 (신생아/태아)
        }
        if (text.contains("영유아")) {
            return LIFE_CYCLE_MAP.get("001"); // 0~6세
        }
        if (text.contains("초등")) {
            return LIFE_CYCLE_MAP.get("002"); // 7~12세
        }
        if (text.contains("중학생") || text.contains("중학교")) {
            return new AgeRange(13, 15);
        }
        if (text.contains("고등학생") || text.contains("고등학교")) {
            return new AgeRange(16, 18);
        }
        if (text.contains("대학생") || text.contains("대학교")) {
            return new AgeRange(19, 29); // 대학생 통상 범위
        }
        if (text.contains("청소년")) {
            return LIFE_CYCLE_MAP.get("003"); // 13~18세
        }
        if (text.contains("청년")) {
            return LIFE_CYCLE_MAP.get("004"); // 19~34세
        }
        if (text.contains("어르신") || text.contains("노인")) {
            return LIFE_CYCLE_MAP.get("006"); // 65세 이상
        }

        return null;
    }
}
