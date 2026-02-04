create table member_identity (
	member_id	number(19)		not null,
	social_login_yn	char(1)		not null,
	password_hash	varchar2(255)		null,
	email	varchar2(320)		null,
	provider_type varchar2(20) default null,
	provider_id varchar2(100) default null
);

alter table member_identity add constraint pk_member_identity primary key (
	member_id
);


ALTER TABLE member_identity ADD (
    provider_type VARCHAR2(20) DEFAULT NULL,
    provider_id   VARCHAR2(100) DEFAULT NULL
);

-- 소셜 로그인 계정 중복 방지 (provider_type, provider_id)
-- Oracle에서 두 컬럼 모두 NULL인 경우 중복을 허용하므로, 일반 회원(NULL, NULL)은 영향받지 않음.
alter table member_identity add constraint uk_member_identity_social unique (
    provider_type,
    provider_id
);
