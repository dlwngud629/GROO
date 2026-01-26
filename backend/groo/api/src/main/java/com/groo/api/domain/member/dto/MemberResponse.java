package com.groo.api.domain.member.dto;

import com.groo.domain.member.entity.Member;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class MemberResponse {

    private Long memberId;
    private String nickname;
    private String userName;
    private String region;
    // 비밀번호 같은 민감한 정보는 절대 Response에 담지 않습니다!

    // Entity -> DTO 변환을 위한 정적 팩토리 메서드
    // API 서비스 계층 코드를 깔끔하게 만들어줍니다.
    public static MemberResponse from(Member member) {
        return new MemberResponse(
                member.getMemberId(),
                member.getNickname(),
                member.getUserName(),
                member.getRegion()
        );
    }
}