package com.groo.domain.member.service;

import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.repository.MemberIdentityRepository;
import com.groo.domain.member.repository.MemberRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MemberServiceTest {

    @InjectMocks
    private MemberService memberService;

    @Mock
    private MemberRepository memberRepository;

    @Mock
    private MemberIdentityRepository memberIdentityRepository;

    @Test
    @DisplayName("마일리지 추가 성공")
    void addMileage_Success() {
        // given
        Long memberId = 1L;
        Member member = createMember();
        member.increaseMileage(100L);

        when(memberRepository.findById(memberId)).thenReturn(Optional.of(member));

        // when
        Long updatedMileage = memberService.addMileage(memberId, 50L);

        // then
        assertThat(updatedMileage).isEqualTo(150L);
        assertThat(member.getMileage()).isEqualTo(150L);
    }

    @Test
    @DisplayName("마일리지 차감 성공")
    void deductMileage_Success() {
        // given
        Long memberId = 1L;
        Member member = createMember();
        member.increaseMileage(100L);

        when(memberRepository.findById(memberId)).thenReturn(Optional.of(member));

        // when
        Long updatedMileage = memberService.deductMileage(memberId, 30L);

        // then
        assertThat(updatedMileage).isEqualTo(70L);
        assertThat(member.getMileage()).isEqualTo(70L);
    }

    @Test
    @DisplayName("마일리지 추가 실패 - 잘못된 입력값")
    void addMileage_InvalidAmount_Fail() {
        // when & then
        assertThatThrownBy(() -> memberService.addMileage(1L, 0L))
                .isInstanceOf(BasicException.class)
                .hasMessageContaining(ErrorCode.INVALID_INPUT_VALUE.getMessage());
    }

    @Test
    @DisplayName("마일리지 차감 실패 - 잔액 부족")
    void deductMileage_Insufficient_Fail() {
        // given
        Long memberId = 1L;
        Member member = createMember();
        member.increaseMileage(20L);

        when(memberRepository.findById(memberId)).thenReturn(Optional.of(member));

        // when & then
        assertThatThrownBy(() -> memberService.deductMileage(memberId, 30L))
                .isInstanceOf(BasicException.class)
                .hasMessageContaining(ErrorCode.INVALID_INPUT_VALUE.getMessage());
    }

    private Member createMember() {
        return Member.builder()
                .nickname("테스트유저")
                .birthDate(LocalDate.of(2000, 1, 1))
                .gender("M")
                .region("서울")
                .city("강남")
                .adminYn("N")
                .parentMember(null)
                .build();
    }
}
