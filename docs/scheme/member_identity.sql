create table member_identity (
	member_id	number(19)		not null,
	social_login_yn	char(1)		not null,
	password_hash	varchar2(255)		null,
	email	varchar2(320)		null
);

alter table member_identity add constraint pk_member_identity primary key (
	member_id
);
