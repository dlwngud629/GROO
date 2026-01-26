create table event (
	event_id	number(19)		generated always as identity	not null,
	member_id	number(19)		not null,
	event_date	date		not null,
	event_text	varchar2(500)	not null
);

alter table event add constraint pk_event primary key (
	event_id
);
