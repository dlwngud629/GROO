package com.groo.domain.member.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.ArrayList;
import java.util.List;

// 1. @Entity: 이 클래스가 JPA가 관리하는 '엔티티'임을 선언.
//    - 이 어노테이션이 붙으면 JPA가 실행 시점에 이 객체를 스캔하여 DB 테이블과 매핑할 준비를 함.
@Entity
// 2. @Table(name = "MEMBER"): 이 엔티티와 매핑될 DB 테이블의 이름을 명시.
//    - 생략하면 클래스 이름(Member)을 그대로 사용하지만, DB 테이블명이 대소문자나 관례에 따라 다를 수 있으므로 명시하는 것이 안전.
@Table(name = "MEMBER")
@Getter
// 4. @NoArgsConstructor(access = AccessLevel.PROTECTED): 파라미터가 없는 기본 생성자를 생성.
//    - JPA(Hibernate)는 DB에서 데이터를 가져와 객체를 생성할 때, 리플렉션 기술을 쓰는데 이때 '기본 생성자'가 필수.
//    - 왜 PROTECTED인가?
//      PUBLIC으로 열어두면 개발자가 실수로 'new Member()'를 호출해서 비어있는(유효하지 않은) 객체를 만들 수 있음.
//      PRIVATE으로 막으면 JPA가 프록시(가짜 객체)를 만들 때 상속을 받지 못해 에러가 날 수 있음.
//      따라서 "JPA 너는 써도 되지만, 다른 개발자는 직접 쓰지 마"라는 의미로 PROTECTED를 씀.
@NoArgsConstructor(access = AccessLevel.PROTECTED)
// 5. @EntityListeners(AuditingEntityListener.class): 엔티티의 변화를 감지하는 리스너를 등록.
//    - 'Auditing'은 감시/기록한다는 뜻. 이 설정이 있어야 @CreatedDate가 붙은 필드에
//      데이터가 저장될 때(INSERT) 자동으로 현재 시간이 들어감.
@EntityListeners(AuditingEntityListener.class)
public class Member {

    @Id // PK(Primary Key, 기본키)임을 지정.
    // IDENTITY 전략: DB의 Auto Increment 기능(MySQL)이나 Identity 컬럼(Oracle)을 사용하여
    // DB가 자동으로 생성해주는 번호를 PK로 쓰겠다는 뜻.
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "member_id") // DB 컬럼명과 매핑
    private Long memberId;

    // 다대일(N:1) 관계 매핑. 여러 회원이 한 명의 보호자(부모)를 가질 수 있음.
    // FetchType.LAZY (지연 로딩):
    // member를 조회할 때 parentMember 데이터는 바로 가져오지 않고,
    // 실제로 getParentMember()를 호출할 때 쿼리를 날려 가져옴. (성능 최적화 필수 옵션)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_member_id") // 외래키(FK) 컬럼명 지정
    private Member parentMember;

    // @NotNull: 자바 레벨에서의 검증. 값이 null이면 저장 전 에러 발생 (Validation 라이브러리)
    // nullable = false: DB 스키마 생성 시 NOT NULL 제약조건 추가 (DDL)
    @NotNull
    @Size(max = 50)
    @Column(name = "nickname", nullable = false, length = 50)
    private String nickname;

    @NotNull
    @Column(name = "birth_date", nullable = false)
    private LocalDate birthDate;

    @NotNull
    @Size(min = 1, max = 1)
    @Column(name = "gender", nullable = false, columnDefinition = "VARCHAR2(1)")
    private String gender; // 'M' (Male) 또는 'F' (Female)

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
    @Size(min = 1, max = 1)
    @Column(name = "admin_yn", nullable = false, columnDefinition = "VARCHAR2(1)")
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

    @OneToMany(mappedBy = "parentMember", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Member> children = new ArrayList<>();

    @Builder
    public Member(String nickname, LocalDate birthDate, String gender, String profileImageUrl, String region, String city, String adminYn, Member parentMember) {
        this.nickname = nickname;
        this.birthDate = birthDate;
        this.gender = gender;
        this.profileImageUrl = profileImageUrl;
        this.region = region;
        this.city = city;
        // adminYn이 들어오지 않으면 기본값 "N" 설정 (null safe)
        this.adminYn = adminYn != null ? adminYn : "N";
        this.parentMember = parentMember;
        // 마일리지 초기값 0 설정
        this.mileage = 0L;
    }

    public void increaseMileage(long amount) {
        if (this.mileage == null) {
            this.mileage = 0L;
        }
        this.mileage += amount;
    }

    public void decreaseMileage(long amount) {
        if (this.mileage == null) {
            this.mileage = 0L;
        }
        this.mileage -= amount;
    }

    public void updateProfile(String nickname, String region, String city, String profileImageUrl) {
        if (nickname != null) this.nickname = nickname;
        if (region != null) this.region = region;
        if (city != null) this.city = city;
        if (profileImageUrl != null) this.profileImageUrl = profileImageUrl;
    }

    /**
     * 만 나이 계산
     */
    public Integer getAge() {
        if (this.birthDate == null) return null;
        return Period.between(this.birthDate, LocalDate.now()).getYears();
    }

    public void updateChildInfo(String nickname, LocalDate birthDate, String gender, String profileImageUrl) {
        if (nickname != null) this.nickname = nickname;
        if (birthDate != null) this.birthDate = birthDate;
        if (gender != null) this.gender = gender;
        if (profileImageUrl != null) this.profileImageUrl = profileImageUrl;
    }
}
