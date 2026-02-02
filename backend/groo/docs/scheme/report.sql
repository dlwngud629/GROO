create table report (
	report_id	number(19)		generated always as identity	not null,
	member_id	number(19)		not null,
	report_content	clob		not null,
	report_date	date		not null,
    emotion_score number(1)     not null
);

alter table report add constraint pk_report primary key (
	report_id
);

alter table report add (
	top_post	clob	null,
	event		clob	null,
	subsidy		clob	null,
	subsidy_url	varchar2(2000)	null,
	summary		clob	null
);
