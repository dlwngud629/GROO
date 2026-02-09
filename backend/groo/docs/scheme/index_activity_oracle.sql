-- Oracle ADB 기준: 내 활동/게시판 커서 조회 성능 개선 인덱스
-- 실행 환경: SQL*Plus, SQLcl, SQL Developer
-- 특징: 이미 존재하면 생성하지 않는 idempotent 스크립트

set serveroutput on;

declare
    v_count number;
begin
    select count(*)
      into v_count
      from user_indexes
     where index_name = 'IDX_POST_BRD_DEL_PID';

    if v_count = 0 then
        execute immediate 'create index IDX_POST_BRD_DEL_PID on POST (BOARD_ID, DELETED_YN, POST_ID)';
        dbms_output.put_line('CREATED: IDX_POST_BRD_DEL_PID');
    else
        dbms_output.put_line('SKIPPED: IDX_POST_BRD_DEL_PID (already exists)');
    end if;
end;
/

declare
    v_count number;
begin
    select count(*)
      into v_count
      from user_indexes
     where index_name = 'IDX_POST_MEM_DEL_PID';

    if v_count = 0 then
        execute immediate 'create index IDX_POST_MEM_DEL_PID on POST (MEMBER_ID, DELETED_YN, POST_ID)';
        dbms_output.put_line('CREATED: IDX_POST_MEM_DEL_PID');
    else
        dbms_output.put_line('SKIPPED: IDX_POST_MEM_DEL_PID (already exists)');
    end if;
end;
/

declare
    v_count number;
begin
    select count(*)
      into v_count
      from user_indexes
     where index_name = 'IDX_PCOM_MEM_PCID';

    if v_count = 0 then
        execute immediate 'create index IDX_PCOM_MEM_PCID on POST_COMMENT (MEMBER_ID, POST_COMMENT_ID)';
        dbms_output.put_line('CREATED: IDX_PCOM_MEM_PCID');
    else
        dbms_output.put_line('SKIPPED: IDX_PCOM_MEM_PCID (already exists)');
    end if;
end;
/

-- 선택 적용(트래픽/실행계획 보고 결정):
-- 내 게시글 + 게시판 필터(boardId) 사용량이 높은 경우
-- create index IDX_POST_MEM_BRD_PID on POST (MEMBER_ID, BOARD_ID, DELETED_YN, POST_ID);

-- 적용 확인
select i.index_name, c.column_name, c.column_position
  from user_indexes i
  join user_ind_columns c
    on i.index_name = c.index_name
 where i.index_name in (
     'IDX_POST_BRD_DEL_PID',
     'IDX_POST_MEM_DEL_PID',
     'IDX_PCOM_MEM_PCID'
 )
 order by i.index_name, c.column_position;
