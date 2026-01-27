create table post (
	post_id	number(19)		generated always as identity	not null,
	board_id	number(19)		not null,
	title	varchar2(200)		not null,
	member_id	number(19)		not null,
	created_at	date default sysdate		not null,
	recommendation_count	number(19)	default 0	not null,
	deleted_yn	char(1)	default 'N'	not null
);

alter table post add constraint pk_post primary key (
	post_id
);
