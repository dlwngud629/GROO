create table post_comment (
	post_comment_id	number(19)		generated always as identity	not null,
	post_id	number(19)		not null,
	member_id	number(19)		not null,
	comment_content	clob		not null,
	created_at	date default sysdate		not null
);

alter table post_comment add constraint pk_post_comment primary key (
	post_comment_id
);

create index idx_postid_postcommentid on post_comment (post_id, post_comment_id);
