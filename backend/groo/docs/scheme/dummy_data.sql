-- Reset (truncate) for seed data created below
-- If other tables reference member/post, truncate those first.
TRUNCATE TABLE post_comment;
TRUNCATE TABLE post_history;
TRUNCATE TABLE post;
TRUNCATE TABLE chat;
TRUNCATE TABLE chat_session;
TRUNCATE TABLE member_identity;
TRUNCATE TABLE member;
TRUNCATE TABLE board;

-- Board seed
INSERT INTO board (board_id, board_name, sort_order, use_yn) VALUES (1, '자유게시판', 1, 'Y');
INSERT INTO board (board_id, board_name, sort_order, use_yn) VALUES (2, '인기글', 2, 'Y');
INSERT INTO board (board_id, board_name, sort_order, use_yn) VALUES (3, '육아꿀팁', 3, 'Y');
INSERT INTO board (board_id, board_name, sort_order, use_yn) VALUES (4, '나눔', 4, 'Y');

-- Members (5 users + 1 admin)
INSERT INTO member (created_at, nickname, birth_date, gender, region, city, mileage, admin_yn) VALUES (SYSDATE-1, 'ssafy1', DATE '1990-01-01', 'F', 'SEOUL', 'SEOUL', 0, 'N');
INSERT INTO member (created_at, nickname, birth_date, gender, region, city, mileage, admin_yn) VALUES (SYSDATE-1, 'ssafy2', DATE '1991-02-02', 'F', 'SEOUL', 'SEOUL', 0, 'N');
INSERT INTO member (created_at, nickname, birth_date, gender, region, city, mileage, admin_yn) VALUES (SYSDATE-1, 'ssafy3', DATE '1990-03-03', 'M', 'SEOUL', 'SEOUL', 0, 'N');
INSERT INTO member (created_at, nickname, birth_date, gender, region, city, mileage, admin_yn) VALUES (SYSDATE-1, 'ssafy4', DATE '1992-04-04', 'F', 'SEOUL', 'SEOUL', 0, 'N');
INSERT INTO member (created_at, nickname, birth_date, gender, region, city, mileage, admin_yn) VALUES (SYSDATE-1, 'ssafy5', DATE '1989-05-05', 'M', 'SEOUL', 'SEOUL', 0, 'N');
INSERT INTO member (created_at, nickname, birth_date, gender, region, city, mileage, admin_yn) VALUES (SYSDATE-1, 'admin1', DATE '1985-06-06', 'M', 'SEOUL', 'SEOUL', 0, 'Y');

-- Child members (under ssafy1)
INSERT INTO member (parent_member_id, created_at, nickname, birth_date, gender, region, city, mileage, admin_yn) VALUES ((SELECT member_id FROM member WHERE nickname='ssafy1'), SYSDATE-1, 'child1', DATE '2018-03-03', 'M', 'SEOUL', 'SEOUL', 0, 'N');
INSERT INTO member (parent_member_id, created_at, nickname, birth_date, gender, region, city, mileage, admin_yn) VALUES ((SELECT member_id FROM member WHERE nickname='ssafy1'), SYSDATE-1, 'child2', DATE '2019-07-07', 'F', 'SEOUL', 'SEOUL', 0, 'N');

-- Member identity
INSERT INTO member_identity (member_id, social_login_yn, password_hash, email) VALUES ((SELECT member_id FROM member WHERE nickname='ssafy1'), 'N', '$2b$10$zQU8zdfSu9br1fXX6E3/BuEQvvzjl9J6/cPq2kUgDaPl12Y2YHasm', 'ssafy1@naver.com');
INSERT INTO member_identity (member_id, social_login_yn, password_hash, email) VALUES ((SELECT member_id FROM member WHERE nickname='ssafy2'), 'N', '$2b$10$zQU8zdfSu9br1fXX6E3/BuEQvvzjl9J6/cPq2kUgDaPl12Y2YHasm', 'ssafy2@naver.com');
INSERT INTO member_identity (member_id, social_login_yn, password_hash, email) VALUES ((SELECT member_id FROM member WHERE nickname='ssafy3'), 'N', '$2b$10$zQU8zdfSu9br1fXX6E3/BuEQvvzjl9J6/cPq2kUgDaPl12Y2YHasm', 'ssafy3@naver.com');
INSERT INTO member_identity (member_id, social_login_yn, password_hash, email) VALUES ((SELECT member_id FROM member WHERE nickname='ssafy4'), 'N', '$2b$10$zQU8zdfSu9br1fXX6E3/BuEQvvzjl9J6/cPq2kUgDaPl12Y2YHasm', 'ssafy4@naver.com');
INSERT INTO member_identity (member_id, social_login_yn, password_hash, email) VALUES ((SELECT member_id FROM member WHERE nickname='ssafy5'), 'N', '$2b$10$zQU8zdfSu9br1fXX6E3/BuEQvvzjl9J6/cPq2kUgDaPl12Y2YHasm', 'ssafy5@naver.com');
INSERT INTO member_identity (member_id, social_login_yn, password_hash, email) VALUES ((SELECT member_id FROM member WHERE nickname='admin1'), 'N', '$2b$10$Yws00s7ac7Glo9xQuIA8LOjDBARBAOyB7ZMIGXJwQ5504c3KYBmTm', 'admin1@naver.com');

-- Chat session + chat (user Q + AI response in same row)
INSERT INTO chat_session (started_at, ended_at) VALUES (SYSDATE-1, SYSDATE-1);

INSERT INTO chat (chat_session_id, member_id, ai_question_text, user_answer_text, user_answer_voice_url, chat_order, started_at)
VALUES ((SELECT MAX(chat_session_id) FROM chat_session), (SELECT member_id FROM member WHERE nickname='ssafy1'),
        '오늘은 어떤 고민이 있나요?',
        '초등 1학년 아이인데 휴대폰을 사줘야 할지 고민이에요. 주변에서 다들 준다고 해서 마음이 흔들려요.',
        NULL, 1, SYSDATE-1);

INSERT INTO chat (chat_session_id, member_id, ai_question_text, user_answer_text, user_answer_voice_url, chat_order, started_at)
VALUES ((SELECT MAX(chat_session_id) FROM chat_session), (SELECT member_id FROM member WHERE nickname='ssafy1'),
        '연락 때문에 고민이 크실 것 같아요. 아이가 혼자 다니는 시간이 있나요?',
        '학원은 아직 없고 하교는 제가 데리러 가요. 그래도 혹시 비상 상황이 걱정돼요. 형편이 넉넉하지 않아서 비용 부담도 커요.',
        NULL, 2, SYSDATE-1);

INSERT INTO chat (chat_session_id, member_id, ai_question_text, user_answer_text, user_answer_voice_url, chat_order, started_at)
VALUES ((SELECT MAX(chat_session_id) FROM chat_session), (SELECT member_id FROM member WHERE nickname='ssafy1'),
        '비용 부담을 줄이면서 연락만 가능한 방법도 있어요. 지금 초등자녀를 위한 지원금 신청기간이에요. 지금 상황에 어울려보여요.',
        '알아봐야겠네요. 도움이 됐어요.',
        NULL, 3, SYSDATE-1);

-- Child chat session + chat
INSERT INTO chat_session (started_at, ended_at) VALUES (SYSDATE-1, SYSDATE-1);

INSERT INTO chat (chat_session_id, member_id, ai_question_text, user_answer_text, user_answer_voice_url, chat_order, started_at)
VALUES ((SELECT MAX(chat_session_id) FROM chat_session), (SELECT member_id FROM member WHERE nickname='child1'),
        '오늘 학교에서 있었던 일 이야기해줄래?',
        '친구가 핸드폰을 자랑하는데 부러웠어요. 쉬는 시간에 게임 보여줬는데 저도 해보고 싶었어요.',
        NULL, 1, SYSDATE-1);

INSERT INTO chat (chat_session_id, member_id, ai_question_text, user_answer_text, user_answer_voice_url, chat_order, started_at)
VALUES ((SELECT MAX(chat_session_id) FROM chat_session), (SELECT member_id FROM member WHERE nickname='child1'),
        '더 해보고 싶은 이야기는 있어?',
        '선생님이 오늘은 규칙 잘 지켜줘서 고맙다고 하셨어요. 그 말이 기분 좋았어요.',
        NULL, 2, SYSDATE-1);
INSERT INTO chat (chat_session_id, member_id, ai_question_text, user_answer_text, user_answer_voice_url, chat_order, started_at)
VALUES ((SELECT MAX(chat_session_id) FROM chat_session), (SELECT member_id FROM member WHERE nickname='child1'),
        '선생님의 칭찬을 받았다니 대견하구나',
        NULL,
        NULL, 2, SYSDATE-1);

-- Posts (board_id = 2, deleted_yn = 'N')
INSERT INTO post (board_id, title, member_id, created_at, recommendation_count, deleted_yn) VALUES (2, '초1인데 받아쓰기가 너무 안 돼요…', (SELECT member_id FROM member WHERE nickname='ssafy1'), SYSDATE-1, 0, 'N');
INSERT INTO post (board_id, title, member_id, created_at, recommendation_count, deleted_yn) VALUES (2, '학교 가기 싫다고 아침마다 울어요', (SELECT member_id FROM member WHERE nickname='ssafy2'), SYSDATE-1, 0, 'N');
INSERT INTO post (board_id, title, member_id, created_at, recommendation_count, deleted_yn) VALUES (2, '친구랑 자주 다투는데 정상일까요?', (SELECT member_id FROM member WHERE nickname='ssafy3'), SYSDATE-1, 0, 'N');
INSERT INTO post (board_id, title, member_id, created_at, recommendation_count, deleted_yn) VALUES (2, '숙제를 혼자 하게 둬야 할까요?', (SELECT member_id FROM member WHERE nickname='ssafy4'), SYSDATE-1, 0, 'N');
INSERT INTO post (board_id, title, member_id, created_at, recommendation_count, deleted_yn) VALUES (2, '학원 몇 개가 적당한 걸까요?', (SELECT member_id FROM member WHERE nickname='ssafy5'), SYSDATE-1, 0, 'N');
INSERT INTO post (board_id, title, member_id, created_at, recommendation_count, deleted_yn) VALUES (2, '초2인데 스마트폰을 달라고 해요', (SELECT member_id FROM member WHERE nickname='admin1'), SYSDATE-1, 0, 'N');
INSERT INTO post (board_id, title, member_id, created_at, recommendation_count, deleted_yn) VALUES (2, '공부는 안 하려는데 놀기만 해요', (SELECT member_id FROM member WHERE nickname='ssafy1'), SYSDATE-1, 0, 'N');
INSERT INTO post (board_id, title, member_id, created_at, recommendation_count, deleted_yn) VALUES (2, '아이가 너무 소극적인 것 같아요', (SELECT member_id FROM member WHERE nickname='ssafy2'), SYSDATE-1, 0, 'N');
INSERT INTO post (board_id, title, member_id, created_at, recommendation_count, deleted_yn) VALUES (2, '편식이 점점 심해지는 느낌이에요', (SELECT member_id FROM member WHERE nickname='ssafy3'), SYSDATE-1, 0, 'N');
INSERT INTO post (board_id, title, member_id, created_at, recommendation_count, deleted_yn) VALUES (2, '다른 집이랑 비교 안 하려고 해도 어렵네요', (SELECT member_id FROM member WHERE nickname='ssafy4'), SYSDATE-1, 0, 'N');

-- Post history (content)
INSERT INTO post_history (post_id, title, content, created_at) VALUES ((SELECT post_id FROM post WHERE title='초1인데 받아쓰기가 너무 안 돼요…'), '초1인데 받아쓰기가 너무 안 돼요…', q'[초1 아이인데 받아쓰기를 보면 너무 속상해요.
집에서 연습은 하는데 막상 시험 보면 다 틀려오네요.
다른 친구들은 잘만 하는 것 같은데 우리 아이만 뒤처지는 느낌이라 마음이 조급해집니다.
이 시기엔 원래 그런 건지, 따로 뭘 더 해줘야 하는 건지 고민돼요.]', SYSDATE-1);
INSERT INTO post_history (post_id, title, content, created_at) VALUES ((SELECT post_id FROM post WHERE title='학교 가기 싫다고 아침마다 울어요'), '학교 가기 싫다고 아침마다 울어요', q'[요즘 아침마다 학교 가기 싫다고 울어요.
배가 아프다, 머리가 아프다 하면서 버티는데 억지로 보내야 할지 고민입니다.
막상 하교하고 오면 괜찮아 보이긴 하는데
이게 단순히 귀찮아서 그런 건지, 뭔가 이유가 있는 건지 모르겠어요.]', SYSDATE-1);
INSERT INTO post_history (post_id, title, content, created_at) VALUES ((SELECT post_id FROM post WHERE title='친구랑 자주 다투는데 정상일까요?'), '친구랑 자주 다투는데 정상일까요?', q'[아이가 학교에서 친구랑 자주 다퉜다고 합니다.
때린 건 아니고 말싸움, 자리 문제 이런 거라는데
너무 잦은 것 같아서 걱정이에요.
이 나이 때 다 겪는 과정인지, 사회성이 부족한 건지 헷갈립니다.]', SYSDATE-1);
INSERT INTO post_history (post_id, title, content, created_at) VALUES ((SELECT post_id FROM post WHERE title='숙제를 혼자 하게 둬야 할까요?'), '숙제를 혼자 하게 둬야 할까요?', q'[숙제를 혼자 하라고 하면 멍하니 앉아만 있고
같이 해주면 그제야 시작해요.
어디까지 도와줘야 하는 건지 모르겠어요.
지금부터 혼자 하게 해야 할까요, 아니면 아직은 같이 해줘도 될까요?]', SYSDATE-1);
INSERT INTO post_history (post_id, title, content, created_at) VALUES ((SELECT post_id FROM post WHERE title='학원 몇 개가 적당한 걸까요?'), '학원 몇 개가 적당한 걸까요?', q'[주변 친구들은 학원 3~4개씩 다니는 것 같은데
우리 아이는 아직 두 개만 다니고 있어요.
괜히 뒤처지는 건 아닐까 걱정되면서도
아이 스트레스 받을까 봐 더 늘리기도 망설여집니다.]', SYSDATE-1);
INSERT INTO post_history (post_id, title, content, created_at) VALUES ((SELECT post_id FROM post WHERE title='초2인데 스마트폰을 달라고 해요'), '초2인데 스마트폰을 달라고 해요', q'[초2 아이가 친구들은 다 있다면서 스마트폰을 달라고 합니다.
아직은 이르다고 생각하는데
학교에서 연락 문제도 있고 고민이 되네요.
다들 언제쯤 처음으로 사주셨나요?]', SYSDATE-1);
INSERT INTO post_history (post_id, title, content, created_at) VALUES ((SELECT post_id FROM post WHERE title='공부는 안 하려는데 놀기만 해요'), '공부는 안 하려는데 놀기만 해요', q'[집에 오면 숙제 겨우 하고 나면
바로 놀 생각만 해요.
공부하라고 하면 표정부터 안 좋아지고요.
이 시기엔 공부 욕심 안 내도 되는 걸까요?]', SYSDATE-1);
INSERT INTO post_history (post_id, title, content, created_at) VALUES ((SELECT post_id FROM post WHERE title='아이가 너무 소극적인 것 같아요'), '아이가 너무 소극적인 것 같아요', q'[학교에서 손도 잘 안 들고
친구들 앞에서 말하는 것도 어려워해요.
집에서는 말도 많고 활발한데
밖에서는 너무 조용한 것 같아서 걱정입니다.
지켜봐도 될 문제일까요?]', SYSDATE-1);
INSERT INTO post_history (post_id, title, content, created_at) VALUES ((SELECT post_id FROM post WHERE title='편식이 점점 심해지는 느낌이에요'), '편식이 점점 심해지는 느낌이에요', q'[어릴 때는 그래도 이것저것 먹었는데
요즘은 싫은 건 아예 입도 안 대요.
매번 밥 먹는 시간이 전쟁이라 너무 스트레스입니다.
억지로 먹여야 할지, 그냥 두면 나아질지 모르겠어요.]', SYSDATE-1);
INSERT INTO post_history (post_id, title, content, created_at) VALUES ((SELECT post_id FROM post WHERE title='다른 집이랑 비교 안 하려고 해도 어렵네요'), '다른 집이랑 비교 안 하려고 해도 어렵네요', q'[머리로는 비교하면 안 된다는 걸 아는데
주변 얘기 듣다 보면 자꾸 비교하게 돼요.
누구네 아이는 벌써 영어책을 읽는다, 수학 선행을 한다 이런 말 들으면
괜히 마음이 흔들립니다.
다들 이런 마음 어떻게 다잡으세요?]', SYSDATE-1);

-- Comments (5 each)
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='초1인데 받아쓰기가 너무 안 돼요…'), (SELECT member_id FROM member WHERE nickname='ssafy2'), '저희 아이도 초1 때 받아쓰기 거의 바닥이었어요. 초2 되니까 갑자기 늘더라고요. 너무 걱정 안 하셔도 돼요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='초1인데 받아쓰기가 너무 안 돼요…'), (SELECT member_id FROM member WHERE nickname='ssafy3'), '지금은 점수보다 읽는 습관이 더 중요한 시기 같아요. 책 많이 읽히니까 자연스럽게 좋아졌어요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='초1인데 받아쓰기가 너무 안 돼요…'), (SELECT member_id FROM member WHERE nickname='ssafy4'), '받아쓰기 연습 너무 시키면 아이가 더 싫어하더라고요. 저는 하루 10분만 했어요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='초1인데 받아쓰기가 너무 안 돼요…'), (SELECT member_id FROM member WHERE nickname='ssafy5'), '다른 애들이 잘하는 것처럼 보여도 다 비슷해요. 겉으로만 그런 경우 많아요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='초1인데 받아쓰기가 너무 안 돼요…'), (SELECT member_id FROM member WHERE nickname='admin1'), '담임 선생님께 한번 슬쩍 여쭤보는 것도 도움 돼요. 객관적으로 봐주시더라고요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='학교 가기 싫다고 아침마다 울어요'), (SELECT member_id FROM member WHERE nickname='ssafy3'), '저희 집도 그랬어요. 한 달 정도 지나니까 괜찮아졌어요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='학교 가기 싫다고 아침마다 울어요'), (SELECT member_id FROM member WHERE nickname='ssafy4'), '억지로 보내긴 했는데, 집에 와서 꼭 얘기 많이 들어줬어요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='학교 가기 싫다고 아침마다 울어요'), (SELECT member_id FROM member WHERE nickname='ssafy5'), '아침에 너무 급하게 준비하면 더 힘들어하더라고요. 조금 일찍 깨워봤어요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='학교 가기 싫다고 아침마다 울어요'), (SELECT member_id FROM member WHERE nickname='admin1'), '큰 문제 없으면 적응 과정일 수도 있어요. 저도 엄청 걱정했었네요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='학교 가기 싫다고 아침마다 울어요'), (SELECT member_id FROM member WHERE nickname='ssafy1'), '그래도 계속 울면 담임이랑 상담은 한번 해보세요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='친구랑 자주 다투는데 정상일까요?'), (SELECT member_id FROM member WHERE nickname='ssafy4'), '이 나이엔 싸우면서 배우는 것 같아요. 저는 너무 개입 안 하려고 해요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='친구랑 자주 다투는데 정상일까요?'), (SELECT member_id FROM member WHERE nickname='ssafy5'), '때리는 거 아니면 크게 걱정 안 하셔도 될 듯해요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='친구랑 자주 다투는데 정상일까요?'), (SELECT member_id FROM member WHERE nickname='admin1'), '집에서 상황 정리해서 말하는 연습 시켜주니까 도움이 됐어요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='친구랑 자주 다투는데 정상일까요?'), (SELECT member_id FROM member WHERE nickname='ssafy1'), '저희 애도 한동안 친구 문제 많다가 어느 순간 사라졌어요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='친구랑 자주 다투는데 정상일까요?'), (SELECT member_id FROM member WHERE nickname='ssafy2'), '아이 말만 듣고 바로 판단 안 하려고 노력 중이에요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='숙제를 혼자 하게 둬야 할까요?'), (SELECT member_id FROM member WHERE nickname='ssafy5'), '초1, 초2는 아직 같이 해줘도 되는 것 같아요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='숙제를 혼자 하게 둬야 할까요?'), (SELECT member_id FROM member WHERE nickname='admin1'), '저는 옆에 앉아만 있어줘요. 답은 안 알려주고요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='숙제를 혼자 하게 둬야 할까요?'), (SELECT member_id FROM member WHERE nickname='ssafy1'), '혼자 하라고 밀어붙였다가 오히려 더 안 하더라고요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='숙제를 혼자 하게 둬야 할까요?'), (SELECT member_id FROM member WHERE nickname='ssafy2'), '조금씩 혼자 하는 시간을 늘리는 게 좋았어요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='숙제를 혼자 하게 둬야 할까요?'), (SELECT member_id FROM member WHERE nickname='ssafy3'), '아이 성향 따라 다른 것 같아요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='학원 몇 개가 적당한 걸까요?'), (SELECT member_id FROM member WHERE nickname='admin1'), '저희 집은 하나만 다녀요. 대신 집에서 책 많이 읽어요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='학원 몇 개가 적당한 걸까요?'), (SELECT member_id FROM member WHERE nickname='ssafy1'), '학원 많아도 아이가 힘들어하면 소용없는 것 같아요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='학원 몇 개가 적당한 걸까요?'), (SELECT member_id FROM member WHERE nickname='ssafy2'), '주변이랑 비교하면 끝이 없더라고요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='학원 몇 개가 적당한 걸까요?'), (SELECT member_id FROM member WHERE nickname='ssafy3'), '체력 생각하면 너무 많이는 비추천이에요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='학원 몇 개가 적당한 걸까요?'), (SELECT member_id FROM member WHERE nickname='ssafy4'), '아이 표정 보고 결정하는 게 제일 맞는 듯해요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='초2인데 스마트폰을 달라고 해요'), (SELECT member_id FROM member WHERE nickname='ssafy1'), '저는 키즈폰으로 시작했어요. 통화만 되는 걸로요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='초2인데 스마트폰을 달라고 해요'), (SELECT member_id FROM member WHERE nickname='ssafy2'), '친구들 다 있다고 해서 흔들리긴 하죠…', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='초2인데 스마트폰을 달라고 해요'), (SELECT member_id FROM member WHERE nickname='ssafy3'), '아직은 없어도 되는 것 같아요. 불편해도요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='초2인데 스마트폰을 달라고 해요'), (SELECT member_id FROM member WHERE nickname='ssafy4'), '약속 정하고 사주면 그나마 괜찮아요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='초2인데 스마트폰을 달라고 해요'), (SELECT member_id FROM member WHERE nickname='ssafy5'), '집집마다 기준 다르니까 너무 고민 마세요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='공부는 안 하려는데 놀기만 해요'), (SELECT member_id FROM member WHERE nickname='ssafy2'), '놀아야 할 나이인 것 같아요. 저는 그냥 두고 있어요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='공부는 안 하려는데 놀기만 해요'), (SELECT member_id FROM member WHERE nickname='ssafy3'), '공부 얘기 꺼내면 표정부터 굳는 거 공감이요…', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='공부는 안 하려는데 놀기만 해요'), (SELECT member_id FROM member WHERE nickname='ssafy4'), '대신 책 읽는 습관만 챙겨주고 있어요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='공부는 안 하려는데 놀기만 해요'), (SELECT member_id FROM member WHERE nickname='ssafy5'), '억지로 시키면 더 멀어지는 것 같아요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='공부는 안 하려는데 놀기만 해요'), (SELECT member_id FROM member WHERE nickname='admin1'), '초등 저학년은 기본만 해도 된다고 믿으려 해요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='아이가 너무 소극적인 것 같아요'), (SELECT member_id FROM member WHERE nickname='ssafy3'), '집에서 활발하면 괜찮다고 하더라고요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='아이가 너무 소극적인 것 같아요'), (SELECT member_id FROM member WHERE nickname='ssafy4'), '저희 애도 밖에서는 조용한 편이에요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='아이가 너무 소극적인 것 같아요'), (SELECT member_id FROM member WHERE nickname='ssafy5'), '성격 차이인 것 같아요. 너무 바꾸려 안 하려고요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='아이가 너무 소극적인 것 같아요'), (SELECT member_id FROM member WHERE nickname='admin1'), '시간 지나면서 조금씩 나아졌어요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='아이가 너무 소극적인 것 같아요'), (SELECT member_id FROM member WHERE nickname='ssafy1'), '자존감만 잘 챙겨주면 된대요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='편식이 점점 심해지는 느낌이에요'), (SELECT member_id FROM member WHERE nickname='ssafy4'), '저는 그냥 안 먹으면 치워요. 며칠 지나니까 먹더라고요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='편식이 점점 심해지는 느낌이에요'), (SELECT member_id FROM member WHERE nickname='ssafy5'), '요리 같이 하니까 확실히 낫긴 했어요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='편식이 점점 심해지는 느낌이에요'), (SELECT member_id FROM member WHERE nickname='admin1'), '억지로 먹이면 더 싫어하더라고요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='편식이 점점 심해지는 느낌이에요'), (SELECT member_id FROM member WHERE nickname='ssafy1'), '한 번에 안 고쳐진다고 생각하니까 마음이 편해졌어요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='편식이 점점 심해지는 느낌이에요'), (SELECT member_id FROM member WHERE nickname='ssafy2'), '엄마 아빠가 잘 먹는 모습 보여주는 게 중요하대요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='다른 집이랑 비교 안 하려고 해도 어렵네요'), (SELECT member_id FROM member WHERE nickname='ssafy5'), '저도 비교 안 하려는데 참 어렵죠.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='다른 집이랑 비교 안 하려고 해도 어렵네요'), (SELECT member_id FROM member WHERE nickname='admin1'), '남 얘기 들으면 마음이 흔들리는 거 정상이에요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='다른 집이랑 비교 안 하려고 해도 어렵네요'), (SELECT member_id FROM member WHERE nickname='ssafy1'), '우리 아이 속도 믿으려 노력 중이에요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='다른 집이랑 비교 안 하려고 해도 어렵네요'), (SELECT member_id FROM member WHERE nickname='ssafy2'), '비교 대신 아이 장점 적어보면 마음이 좀 편해졌어요.', SYSDATE-1);
INSERT INTO post_comment (post_id, member_id, comment_content, created_at) VALUES ((SELECT post_id FROM post WHERE title='다른 집이랑 비교 안 하려고 해도 어렵네요'), (SELECT member_id FROM member WHERE nickname='ssafy3'), '한 번씩 흔들려도 다시 돌아오면 되는 것 같아요.', SYSDATE-1);

COMMIT;
