package com.groo.domain.member.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String email;
    private String password;
    private String name;

<<<<<<< Updated upstream
    // TODO: Add other fields and business logic methods
=======
    // @NotNull: 자바 레벨에서의 검증. 값이 null이면 저장 전 에러 발생 (Validation 라이브러리)
    // nullable = false: DB 스키마 생성 시 NOT NULL 제약조건 추가 (DDL)
    @NotNull
    @Size(max = 50)
    @Column(name = "nickname", nullable = false, length = 50)
    private String nickname;

    @NotNull
    @Size(max = 50)
    @Column(name = "user_name", nullable = false, length = 50)
    private String userName;

    @NotNull
    @Column(name = "birth_date", nullable = false)
    private LocalDate birthDate;

    @NotNull
    @Size(max = 50)
    @Column(name = "region", nullable = false, length = 50)
    private String region;

    @NotNull
    @Size(max = 50)
    @Column(name = "city", nullable = false, length = 50)
    private String city;

    @Size(max = 2000)
    @Column(name = "profile_image_url", length = 2000)
    private String profileImageUrl;

    @Size(max = 2000)
    @Column(name = "avatar_url", length = 2000)
    private String avatarUrl;

    @Size(max = 255)
    @Column(name = "profile_password", length = 255)
    private String profilePassword;

    // columnDefinition: Oracle NUMBER(19) 타입을 명시
    @Column(name = "mileage", columnDefinition = "NUMBER(19)")
    private Long mileage;

    @NotNull
    // 6. @Size(min = 1, max = 1): 문자열 길이를 정확히 1로 제한.
    //    DB 컬럼은 VARCHAR2(2)로 되어 있지만 실제 값은 'Y'/'N' 한 글자만 허용한다.
    @Size(min = 1, max = 1)
    @Column(name = "admin_yn", nullable = false, columnDefinition = "VARCHAR2(2)")
    private String adminYn;

    // 7. @CreatedDate: 엔티티가 생성되어 저장될 때(persist), 현재 시간을 자동으로 주입.
    //    이걸 쓰려면 위 클래스 레벨의 @EntityListeners 설정과 메인 클래스의 @EnableJpaAuditing이 필요.
    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false, columnDefinition = "DATE") // updatable=false: 수정 시에는 이 값이 변하지 않도록 막음
    private LocalDateTime createdAt;

    // 8. 양방향 매핑 (Member <-> MemberIdentity)
    //    - mappedBy = "member": "나는 연관 관계의 주인이 아니에요(거울이에요)"라는 뜻
    //      실제 외래키(FK)는 반대편인 MemberIdentity 테이블에 있다는 것을 알림
    //    - 용도: Member 객체만 가지고 있을 때, 별도의 쿼리 없이 member.getMemberIdentity()로
    //      인증 정보(이메일 등)를 조회하기 위해 사용. (객체 그래프 탐색)
    //    - CascadeType.ALL: Member가 삭제되면 연결된 MemberIdentity도 같이 삭제하겠다는 의미.
    @OneToOne(mappedBy = "member", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private MemberIdentity memberIdentity;

    @Builder
    public Member(String nickname, String userName, LocalDate birthDate, String region, String city, String adminYn, Member parentMember) {
        this.nickname = nickname;
        this.userName = userName;
        this.birthDate = birthDate;
        this.region = region;
        this.city = city;
        // adminYn이 들어오지 않으면 기본값 "N" 설정 (null safe)
        this.adminYn = adminYn != null ? adminYn : "N";
        this.parentMember = parentMember;
        // 마일리지 초기값 0 설정
        this.mileage = 0L;
    }
>>>>>>> Stashed changes
}
