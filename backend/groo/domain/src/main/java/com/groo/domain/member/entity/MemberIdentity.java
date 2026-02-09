package com.groo.domain.member.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "MEMBER_IDENTITY")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MemberIdentity {

    @Id
    @Column(name = "member_id")
    private Long memberId;

    // 위 memberId는 member에서 사용하는 id를 사용해야하기에 이 설정을 통해 먼저 생성된 member 객체의 id를 가져와
    // memberId에 설정해달라는 의미
    @MapsId // Member의 PK를 식별자로 사용
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id")
    private Member member;

    @NotNull
    @Size(min = 1, max = 1)
    @Column(name = "social_login_yn", nullable = false, columnDefinition = "CHAR(1)")
    private String socialLoginYn;

    @Size(max = 255)
    @Column(name = "password_hash", length = 255)
    private String passwordHash;

    @Email
    @Size(max = 320)
    @Column(name = "email", length = 320, unique = true)
    private String email;

    @Column(name = "provider_type", length = 20)
    private String providerType;

    @Column(name = "provider_id", length = 100)
    private String providerId;

    @Builder
    public MemberIdentity(Member member, String socialLoginYn, String passwordHash, String email, String providerType, String providerId) {
        this.member = member;
        this.socialLoginYn = socialLoginYn;
        this.passwordHash = passwordHash;
        this.email = email;
        this.providerType = providerType;
        this.providerId = providerId;
    }

    public void changePassword(String newPasswordHash) {
        this.passwordHash = newPasswordHash;
    }
}
