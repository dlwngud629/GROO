package com.groo.domain.member.service;

import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.entity.MemberIdentity;
import com.groo.domain.member.repository.MemberIdentityRepository;
import com.groo.domain.member.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class MemberService {

    private final MemberRepository memberRepository;
    private final MemberIdentityRepository memberIdentityRepository;

    /**
     * 회원 가입 (등록)
     * Member(기본정보)와 MemberIdentity(인증정보)를 함께 저장하는 트랜잭션.
     */
    @Transactional // 하나라도 실패하면 전체 롤백(Rollback) 되어야 하므로 트랜잭션 필수
    public Long join(Member member, MemberIdentity identity) {
        // 1. 중복 검증 (도메인의 무결성 보호)
        if (memberRepository.existsByNickname(member.getNickname())) {
            throw new BasicException(ErrorCode.MEMBER_ID_DUPLICATE); // 닉네임 중복 에러
        }
        if (memberIdentityRepository.existsByEmail(identity.getEmail())) {
            throw new BasicException(ErrorCode.MEMBER_ID_DUPLICATE); // 이메일 중복 에러
        }

        // 2. Member 저장
        // 이때 DB에서 Auto Increment로 member_id가 생성.
        Member savedMember = memberRepository.save(member);

        // 3. MemberIdentity 저장
        // @MapsId 덕분에 identity는 savedMember의 ID를 자신의 ID(PK)로 사용.
        // identity 객체는 이미 controller/service 단계에서 member와 연결되어 들어왔다고 가정하거나,
        // 여기서 명시적으로 연결해줄 수도 있음. (API Service에서 연결 예정)
        memberIdentityRepository.save(identity);

        return savedMember.getMemberId();
    }

    /**
     * 회원 단건 조회 (읽기)
     */
    @Transactional(readOnly = true) // 읽기 전용 트랜잭션 (성능 최적화)
    public Member findMember(Long memberId) {
        return memberRepository.findById(memberId)
                .orElseThrow(() -> new BasicException(ErrorCode.MEMBER_NOT_FOUND));
    }
}