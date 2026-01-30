create table chat_session (
	chat_session_id	number(19)		generated always as identity	not null,
	started_at	date default sysdate		not null,
	ended_at	date		null
);

alter table chat_session add constraint pk_chatsession primary key (
	chat_session_id
);

CREATE INDEX idx_endedat_startedat ON chat_session (ended_at, started_at);
