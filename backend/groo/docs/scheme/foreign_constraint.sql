alter table event add constraint fk_event_member foreign key (
	member_id
)
references member (
	member_id
) on delete cascade;

alter table post_comment add constraint fk_post_comment_post foreign key (
	post_id
)
references post (
	post_id
) on delete cascade;

alter table post_comment add constraint fk_post_comment_member foreign key (
	member_id
)
references member (
	member_id
) on delete cascade;

alter table chat add constraint fk_chat_chat_session foreign key (
	chat_session_id
)
references chat_session (
	chat_session_id
) on delete cascade;

alter table chat add constraint fk_chat_member foreign key (
	member_id
)
references member (
	member_id
) on delete cascade;

alter table member_identity add constraint fk_member_identity_member foreign key (
	member_id
)
references member (
	member_id
) on delete cascade;

alter table report add constraint fk_report_member foreign key (
	member_id
)
references member (
	member_id
) on delete cascade;

alter table post add constraint fk_post_board foreign key (
	board_id
)
references board (
	board_id
);

alter table post add constraint fk_post_member foreign key (
	member_id
)
references member (
	member_id
) on delete cascade;

alter table recommendation add constraint fk_recommendation_member foreign key (
	member_id
)
references member (
	member_id
) on delete cascade;

alter table recommendation add constraint fk_recommendation_post foreign key (
	post_id
)
references post (
	post_id
) on delete cascade;

alter table post_history add constraint fk_post_history_post foreign key (
	post_id
)
references post (
	post_id
) on delete cascade;

alter table member add constraint fk_member_parent foreign key (
	parent_member_id
)
references member (
	member_id
) on delete cascade;

alter table policy_scrap add constraint fk_policy_scrap_policy foreign key (
	policy_id
)
references policy (
	policy_id
) on delete cascade;

alter table policy_scrap add constraint fk_policy_scrap_member foreign key (
	member_id
)
references member (
	member_id
) on delete cascade;