create table board (
	board_id	number(19)		not null,
	board_name	varchar2(50)		not null,
	sort_order	number(10)		not null,
	use_yn	char(1)		not null
);

alter table board add constraint pk_board primary key (
	board_id
);