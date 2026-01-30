package com.groo.domain.policy.infra.dto.open_api;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.groo.domain.policy.entity.Policy;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class WelfareItemTest {

    @Test
    @DisplayName("API 연령 정보가 있으면 우선 사용한다")
    void preferApiAge() {
        // given
        String json = """
                {
                    "servId": "WLF001",
                    "servNm": "테스트",
                    "servDgst": "설명",
                    "tgtrMinAge": "10",
                    "tgtrMaxAge": "20",
                    "servDtlLink": "http://test.com"
                }
                """;
        WelfareItem item = parseJson(json);

        // when
        Policy policy = item.toEntity();

        // then
        assertThat(policy.getMinAge()).isEqualTo(10);
        assertThat(policy.getMaxAge()).isEqualTo(20);
    }

    @Test
    @DisplayName("API 연령 정보가 없으면 텍스트(제목+내용)에서 추출한다")
    void fallbackToTextParser() {
        // given
        // tgtrMinAge 없음, 내용에 '만 18세 미만' 포함
        String json = """
                {
                    "servId": "WLF002",
                    "servNm": "청소년 지원 사업",
                    "servDgst": "만 18세 미만 청소년을 위한 정책입니다.",
                    "servDtlLink": "http://test.com"
                }
                """;
        WelfareItem item = parseJson(json);

        // when
        Policy policy = item.toEntity();

        // then
        assertThat(policy.getMinAge()).isEqualTo(0);
        assertThat(policy.getMaxAge()).isEqualTo(17); // 18세 미만 -> 17세
    }

    @Test
    @DisplayName("연령 정보도 없고 텍스트에서도 추출 못하면 null로 남는다")
    void keepNullIfNoInfo() {
        // given
        String json = """
                {
                    "servId": "WLF003",
                    "servNm": "전국민 재난지원금",
                    "servDgst": "모든 국민 대상",
                    "servDtlLink": "http://test.com"
                }
                """;
        WelfareItem item = parseJson(json);

        // when
        Policy policy = item.toEntity();

        // then
        assertThat(policy.getMinAge()).isNull();
        assertThat(policy.getMaxAge()).isNull();
    }

    private WelfareItem parseJson(String json) {
        try {
            return new ObjectMapper().readValue(json, WelfareItem.class);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}
