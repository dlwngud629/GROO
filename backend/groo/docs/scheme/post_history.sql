create table post_history (
	post_history_id	number(19)		generated always as identity	not null,
	post_id	number(19)		not null,
	title VARCHAR2(200)		not null,
	content	clob		not null,
	created_at	date default sysdate not null
);

alter table post_history add constraint pk_post_history primary key (
	post_history_id
);

create index idx_postid_posthistoryid on post_history ( post_id, post_history_id);
