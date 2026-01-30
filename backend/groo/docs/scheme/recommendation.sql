create table recommendation (
	recommendation_id	number(19)		generated always as identity	not null,
	member_id	number(19)		not null,
	post_id	number(19)		not null,
	recommended_at	date default sysdate		not null
);

alter table recommendation add constraint pk_recommendation primary key (
	recommendation_id
);
