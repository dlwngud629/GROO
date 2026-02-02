package com.groo.domain.common.enums;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

class RegionTest {

    @ParameterizedTest
    @ValueSource(strings = { "SEOUL", "seoul", "Seoul" })
    @DisplayName("영문 지역명(대소문자 무관)으로 Region을 찾을 수 있다")
    void findByEnglishNameTest(String input) {
        // when
        Optional<Region> result = Region.fromName(input);

        // then
        assertThat(result).isPresent();
        assertThat(result.get()).isEqualTo(Region.SEOUL);
    }

    @Test
    @DisplayName("한글 지역명으로 Region을 찾을 수 있다")
    void findByKoreanNameTest() {
        assertThat(Region.fromName("서울")).contains(Region.SEOUL);
        assertThat(Region.fromName("서울특별시")).contains(Region.SEOUL);
        assertThat(Region.fromName("서울시")).contains(Region.SEOUL);
    }

    @Test
    @DisplayName("존재하지 않는 지역명은 Empty를 반환한다")
    void unknownRegionTest() {
        assertThat(Region.fromName("UnknownCity")).isEmpty();
    }

    @Test
    @DisplayName("모든 Enum Name에 대해 매칭이 성공해야 한다")
    void allEnumNamesTest() {
        for (Region region : Region.values()) {
            if (region == Region.ALL)
                continue; // ALL은 제외 (보통 입력으로 안 들어옴)

            // when
            Optional<Region> result = Region.fromName(region.name());

            // then
            assertThat(result).isPresent();
            assertThat(result.get()).isEqualTo(region);
        }
    }
}
