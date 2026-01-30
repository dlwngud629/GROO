create table member (
	member_id	number(19)		generated always as identity	not null,
	parent_member_id	number(19)		null,
	created_at	date default sysdate		not null,
	nickname	varchar2(50)		not null,
	profile_image_url	varchar2(2000)		null,
	avatar_url	varchar2(2000)		null,
	profile_password	varchar2(255)		null,
	birth_date	date		not null,
    gender varchar2(1)      not null,
	region	varchar2(50)		not null,
	city	varchar2(50)		not null,
	mileage number(19) 			null,
	admin_yn varchar2(1)			not null,
	gender varchar2(1)			not null,
	constraint chk_member_mileage_non_negative check (mileage >= 0)
);

alter table member add constraint pk_member primary key (
	member_id
);
