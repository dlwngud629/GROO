package com.groo.domain.common.enums;

import java.util.Arrays;
import java.util.Optional;

/**
 * 행정표준코드 기반 지역(Region) Enum
 * - API에서 지역 코드로 필터링할 수 있도록 지원합니다.
 * - Open API의 지역명(시도명)을 표준화된 Enum으로 변환합니다.
 */
public enum Region {
    // 전국 (Default)
    ALL("00", "전국", "전국"),

    // 특별시/광역시
    SEOUL("11", "서울", "서울특별시"),
    BUSAN("26", "부산", "부산광역시"),
    DAEGU("27", "대구", "대구광역시"),
    INCHEON("28", "인천", "인천광역시"),
    GWANGJU("29", "광주", "광주광역시"),
    DAEJEON("30", "대전", "대전광역시"),
    ULSAN("31", "울산", "울산광역시"),
    SEJONG("36", "세종", "세종특별자치시"),

    // 도
    GYEONGGI("41", "경기", "경기도"),
    GANGWON("42", "강원", "강원특별자치도"),
    CHUNGBUK("43", "충북", "충청북도"),
    CHUNGNAM("44", "충남", "충청남도"),
    JEONBUK("45", "전북", "전북특별자치도"),
    JEONNAM("46", "전남", "전라남도"),
    GYEONGBUK("47", "경북", "경상북도"),
    GYEONGNAM("48", "경남", "경상남도"),
    JEJU("50", "제주", "제주특별자치도");

    private final String code; // 행정표준코드 (앞 2자리)
    private final String shortName; // 약칭 (서울, 경기)
    private final String fullName; // 정식명칭 (서울특별시, 경기도)

    Region(String code, String shortName, String fullName) {
        this.code = code;
        this.shortName = shortName;
        this.fullName = fullName;
    }

    public String getCode() {
        return code;
    }

    public String getShortName() {
        return shortName;
    }

    public String getFullName() {
        return fullName;
    }

    /**
     * 지역명(문자열)으로 Region Enum 찾기
     * "서울", "서울특별시", "서울시" 모두 SEOUL로 매핑
     * 
     * @param name API에서 받은 지역명
     * @return 매칭되는 Region, 없으면 Optional.empty()
     */
    public static Optional<Region> fromName(String name) {
        if (name == null || name.isBlank()) {
            return Optional.of(ALL);
        }

        String trimmed = name.trim();

        return Arrays.stream(values())
                .filter(r -> r.shortName.equals(trimmed)
                        || r.fullName.equals(trimmed)
                        || r.name().equalsIgnoreCase(trimmed) // 영문("SEOUL") 매칭 추가
                        || trimmed.startsWith(r.shortName)) // "서울시" 등 처리
                .findFirst();
    }

    /**
     * 지역 코드(String)로 Region Enum 찾기
     * 
     * @param code 행정표준코드 (예: "11")
     * @return 매칭되는 Region, 없으면 Optional.empty()
     */
    public static Optional<Region> fromCode(String code) {
        if (code == null || code.isBlank()) {
            return Optional.empty();
        }

        return Arrays.stream(values())
                .filter(r -> r.code.equals(code))
                .findFirst();
    }

    /**
     * 지역명을 Region으로 변환 (기본값: ALL)
     * Open API 파서에서 사용
     */
    public static Region fromNameOrDefault(String name) {
        return fromName(name).orElse(ALL);
    }

    /**
     * 코드 또는 이름으로 Region 찾기 (검색 API용)
     * 클라이언트가 "11"을 보내든 "서울"을 보내든 처리 가능
     */
    public static Optional<Region> fromCodeOrName(String input) {
        if (input == null || input.isBlank()) {
            return Optional.empty();
        }

        // 숫자인 경우 코드로 검색
        if (input.matches("\\d+")) {
            return fromCode(input);
        }
        // 문자열인 경우 이름으로 검색
        return fromName(input);
    }
}
