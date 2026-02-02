package com.groo.domain.policy.infra.dto.open_api;

import com.groo.domain.policy.entity.Policy;
import com.groo.domain.common.enums.Region;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

class WelfareItemTest {

    @Test
    @DisplayName("Region이 null이면 '전국'으로 설정된다")
    void regionDefaultTest() {
        // given
        WelfareItem item = new WelfareItem();
        item.setServId("TEST_001");
        item.setServNm("테스트 정책");
        item.setServDtlLink("http://test.com");
        item.setCtpvNm(null); // Region Null

        // when
        Policy policy = item.toEntity();

        // then
        assertThat(policy).isNotNull();
        assertThat(policy.getRegion()).isEqualTo(Region.ALL);
    }

    @Test
    @DisplayName("Age가 null이면 0~150세로 설정된다")
    void ageDefaultTest() {
        // given
        WelfareItem item = new WelfareItem();
        item.setServId("TEST_002");
        item.setServNm("테스트 정책");
        item.setServDtlLink("http://test.com");
        item.setTgtrMinAge(null);
        item.setTgtrMaxAge(null);

        // when
        Policy policy = item.toEntity();

        // then
        assertThat(policy.getMinAge()).isEqualTo(0);
        assertThat(policy.getMaxAge()).isEqualTo(150);
    }

    @Test
    @DisplayName("Category 파싱이 동작하며, 없으면 '기타'로 설정된다")
    void categoryParsingTest() {
        // given
        WelfareItem item1 = new WelfareItem();
        item1.setServId("TEST_003");
        item1.setServNm("테스트1");
        item1.setServDtlLink("http://test.com");
        item1.setLifeNmArray("영유아, 아동");

        WelfareItem item2 = new WelfareItem();
        item2.setServId("TEST_004");
        item2.setServNm("테스트2");
        item2.setServDtlLink("http://test.com");
        item2.setLifeNmArray(null); // Category Null

        // when
        Policy policy1 = item1.toEntity();
        Policy policy2 = item2.toEntity();

        // then
        assertThat(policy1.getCategory()).contains("영유아").contains("아동");
        assertThat(policy2.getCategory()).isEqualTo("기타");
    }

    @Test
    @DisplayName("과거 날짜(2025년)는 2026년 하반기로 변환된다")
    void dateNormalizationTest() {
        // given
        WelfareItem item = new WelfareItem();
        item.setServId("TEST_005");
        item.setServNm("테스트 정책");
        item.setServDtlLink("http://test.com");
        item.setServSeDate("2025-01-01");
        item.setServEdDate("2025-12-31");

        // when
        Policy policy = item.toEntity();

        // then
        assertThat(policy.getStartDate().getYear()).isEqualTo(2026);
        assertThat(policy.getEndDate().getYear()).isEqualTo(2026);
        assertThat(policy.getStartDate()).isAfterOrEqualTo(LocalDate.of(2026, 7, 1));
    }
}
