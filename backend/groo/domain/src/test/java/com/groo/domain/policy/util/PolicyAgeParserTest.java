package com.groo.domain.policy.util;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.assertj.core.api.Assertions.assertThat;

class PolicyAgeParserTest {

    @ParameterizedTest
    @DisplayName("텍스트에서 연령 범위를 추출한다")
    @CsvSource({
            "만 6세 ~ 12세 이하, 6, 12",
            "만 18세 미만, 0, 17",
            "65세 이상, 65, 150",
            "19세 ~ 34세 청년, 19, 34",
            "7세~12세, 7, 12",
            "임신부 지원, 0, 1",
            "초등학생 대상, 7, 12",
            "중학생, 13, 15",
            "고등학생, 16, 18",
            "대학생, 19, 29",
            "텍스트 없음, , ", // null expected
            "전국민 대상, , " // null expected
    })
    void parseAgeFromText(String text, Integer expectedMin, Integer expectedMax) {
        // when
        PolicyAgeParser.AgeRange result = PolicyAgeParser.parse(text);

        // then
        if (expectedMin == null) {
            assertThat(result).isNull();
        } else {
            assertThat(result).isNotNull();
            assertThat(result.minAge()).isEqualTo(expectedMin);
            assertThat(result.maxAge()).isEqualTo(expectedMax);
        }
    }

    @Test
    @DisplayName("생애주기 코드(001: 영유아)를 매핑한다")
    void mapLifeCycle_Infant() {
        PolicyAgeParser.AgeRange result = PolicyAgeParser.mapByLifeCycle("001");
        assertThat(result.minAge()).isEqualTo(0);
        assertThat(result.maxAge()).isEqualTo(6);
    }
}
