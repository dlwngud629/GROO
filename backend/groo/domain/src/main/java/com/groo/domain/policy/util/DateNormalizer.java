package com.groo.domain.policy.util;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Random;

/**
 * [날짜 정규화 유틸리티]
 * 2025년 기준의 OpenAPI 데이터를 2026년 하반기(7월~12월) 데이터로 임의 변환하여
 * 현재 시점에서 유효한 정책으로 보이게 함.
 */
public class DateNormalizer {

    private static final LocalDate NORMALIZE_START = LocalDate.of(2026, 7, 1);
    private static final LocalDate NORMALIZE_END = LocalDate.of(2026, 12, 31);
    private static final Random random = new Random();

    public static LocalDate normalize(LocalDate original) {
        if (original == null) {
            return null;
        }

        // 현재 날짜보다 이전(마감된 정책)이거나, 2026년 이전 데이터라면 변환 수행
        if (original.isBefore(LocalDate.now()) || original.getYear() <= 2025) {
            long days = ChronoUnit.DAYS.between(NORMALIZE_START, NORMALIZE_END);
            int dayOffset = random.nextInt((int) days + 1);
            return NORMALIZE_START.plusDays(dayOffset);
        }

        return original;
    }
}
