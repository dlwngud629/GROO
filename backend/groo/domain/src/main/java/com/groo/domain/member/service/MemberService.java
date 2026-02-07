package com.groo.domain.member.service;

import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.entity.MemberIdentity;
import com.groo.domain.member.repository.MemberIdentityRepository;
import com.groo.domain.member.repository.MemberRepository;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * 회원 도메인 서비스
 * 
 * [역할]
 * - 회원과 관련된 순수 비즈니스 규칙을 처리합니다. (중복 검사, 저장 등)
 * - 트랜잭션의 단위가 됩니다.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true) // 기본적으로 읽기 전용
public class MemberService {

    private final MemberRepository memberRepository;
    private final MemberIdentityRepository memberIdentityRepository;
    private final EntityManager entityManager;

    /**
     * 회원 가입 (등록)
     * Member(기본정보)와 MemberIdentity(인증정보)를 함께 저장하는 트랜잭션.
     */
    @Transactional // 쓰기 트랜잭션
    public Long join(Member member, MemberIdentity identity) {
        // 1. 중복 검증 (API 레벨에서도 하겠지만, 도메인 무결성을 위해 한 번 더 수행)
        validateDuplicateNickname(member.getNickname());
        validateDuplicateEmail(identity.getEmail());

        // 2. Member 저장
        // 이때 DB에서 Auto Increment로 member_id가 생성됨.
        Member savedMember = memberRepository.save(member);

        // 3. MemberIdentity 저장 (Cascade가 걸려있다면 생략 가능하지만 명시적으로 저장)
        // identity는 API Service에서 이미 member와 연관관계(setMember)가 맺어져 있어야 함.
        memberIdentityRepository.save(identity);

        return savedMember.getMemberId();
    }

    /**
     * 자녀 등록 (아이 추가)
     */
    @Transactional
    public Long addChild(Member parent, Member child) {
        // 가족 내 닉네임 중복 검사
        if (memberRepository.existsByParentMemberAndNickname(parent, child.getNickname())) {
            throw new BasicException(ErrorCode.MEMBER_NICKNAME_DUPLICATE);
        }

        return memberRepository.save(child).getMemberId();
    }

    /**
     * 이메일 중복 검사 (Public - 외부 호출용)
     */
    public void validateDuplicateEmail(String email) {
        if (memberIdentityRepository.existsByEmail(email)) {
            throw new BasicException(ErrorCode.MEMBER_EMAIL_DUPLICATE);
        }
    }

    /**
     * 닉네임 중복 검사 (Public - 외부 호출용)
     * 부모 회원(parent_member_id IS NULL)끼리만 중복을 검사합니다.
     */
    public void validateDuplicateNickname(String nickname) {
        if (memberRepository.existsByNicknameAndParentMemberIsNull(nickname)) {
            throw new BasicException(ErrorCode.MEMBER_NICKNAME_DUPLICATE);
        }
    }

    /**
     * 회원 단건 조회 (읽기)
     */
    public Member findMember(Long memberId) {
        return memberRepository.findById(memberId)
                .orElseThrow(() -> new BasicException(ErrorCode.MEMBER_NOT_FOUND));
    }

    /**
     * 마일리지 추가
     */
    @Transactional
    public Long addMileage(Long memberId, Long amount) {
        validateMileageAmount(amount);
        Member member = findMember(memberId);
        member.increaseMileage(amount);
        return member.getMileage();
    }

    /**
     * 마일리지 차감
     */
    @Transactional
    public Long deductMileage(Long memberId, Long amount) {
        validateMileageAmount(amount);
        Member member = findMember(memberId);
        long currentMileage = member.getMileage() != null ? member.getMileage() : 0L;
        if (currentMileage < amount) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
        member.decreaseMileage(amount);
        return member.getMileage();
    }

    /**
     * 회원 정보 수정
     */
    @Transactional
    public void updateMemberProfile(Long memberId, String nickname, String region, String city, String profileImageUrl) {
        Member member = findMember(memberId);

        // 닉네임 변경 시 중복 검사
        if (nickname != null && !nickname.equals(member.getNickname())) {
            validateDuplicateNickname(nickname);
        }

        member.updateProfile(nickname, region, city, profileImageUrl);
    }

    /**
     * 회원 탈퇴 (삭제)
     */
    @Transactional
    public void deleteMember(Member member) {
        deleteMemberHierarchy(member.getMemberId());
    }

    /**
     * DB FK 설정이 일부 누락되어도 회원 탈퇴가 안정적으로 동작하도록
     * 의존 데이터를 명시적으로 삭제한 뒤 회원을 삭제합니다.
     */
    @SuppressWarnings("unchecked")
    private void deleteMemberHierarchy(Long memberId) {
        // 1) 자녀(하위 계정)를 먼저 재귀 삭제
        List<Number> childIds = entityManager.createNativeQuery(
                        "SELECT MEMBER_ID FROM MEMBER WHERE PARENT_MEMBER_ID = :memberId")
                .setParameter("memberId", memberId)
                .getResultList();

        for (Number childId : childIds) {
            deleteMemberHierarchy(childId.longValue());
        }

        // 2) 회원이 작성/참여한 데이터 정리
        executeDelete("DELETE FROM RECOMMENDATION WHERE MEMBER_ID = :memberId", memberId);
        executeDelete("DELETE FROM POLICY_SCRAP WHERE MEMBER_ID = :memberId", memberId);
        executeDelete("DELETE FROM POST_COMMENT WHERE MEMBER_ID = :memberId", memberId);
        executeDelete("DELETE FROM REPORT WHERE MEMBER_ID = :memberId", memberId);
        executeDelete("DELETE FROM EVENT WHERE MEMBER_ID = :memberId", memberId);
        executeDelete("DELETE FROM CHAT WHERE MEMBER_ID = :memberId", memberId);

        // 3) 회원이 작성한 게시글의 하위 데이터 정리
        executeDelete("DELETE FROM RECOMMENDATION WHERE POST_ID IN (SELECT POST_ID FROM POST WHERE MEMBER_ID = :memberId)", memberId);
        executeDelete("DELETE FROM POST_COMMENT WHERE POST_ID IN (SELECT POST_ID FROM POST WHERE MEMBER_ID = :memberId)", memberId);
        executeDelete("DELETE FROM POST_HISTORY WHERE POST_ID IN (SELECT POST_ID FROM POST WHERE MEMBER_ID = :memberId)", memberId);
        executeDelete("DELETE FROM POST WHERE MEMBER_ID = :memberId", memberId);

        // 4) 본인 계정 데이터 삭제
        executeDelete("DELETE FROM MEMBER_IDENTITY WHERE MEMBER_ID = :memberId", memberId);
        executeDelete("DELETE FROM MEMBER WHERE MEMBER_ID = :memberId", memberId);
    }

    private void executeDelete(String sql, Long memberId) {
        entityManager.createNativeQuery(sql)
                .setParameter("memberId", memberId)
                .executeUpdate();
    }

    private void validateMileageAmount(Long amount) {
        if (amount == null || amount <= 0) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
    }
}
