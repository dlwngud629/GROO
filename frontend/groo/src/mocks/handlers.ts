import { http, HttpResponse } from 'msw';

export const handlers = [
  // 게시판 목록 조회
  http.get('/api/v1/boards', () => {
    return HttpResponse.json({
      code: "SUCCESS",
      message: "요청이 성공했습니다.",
      data: {
        items: [
          { boardId: 1, boardName: "꿀팁" },
          { boardId: 2, boardName: "육아" },
          { boardId: 3, boardName: "자유게시판" },
        ]
      }
    });
  }),

  // 게시글 목록 조회
  http.get('/api/v1/boards/:boardId/posts', ({ params, request }) => {
    const boardId = Number(params.boardId);
    const url = new URL(request.url);
    const cursor = url.searchParams.get('cursor');

    // 샘플 데이터
    const allPosts = [
      {
        postId: 120,
        boardId: boardId,
        title: `${boardId}번 게시판의 첫 번째 글`,
        memberId: 3,
        createdAt: "2024-01-15 12:00:00",
        recommendationCount: 2,
      },
      {
        postId: 119,
        boardId: boardId,
        title: "MSW를 이용한 모킹 테스트 중입니다.",
        memberId: 5,
        createdAt: "2024-01-15 11:40:00",
        recommendationCount: 5,
      },
      {
        postId: 118,
        boardId: boardId,
        title: "이것은 가짜 서버에서 보내는 데이터입니다.",
        memberId: 10,
        createdAt: "2024-01-14 15:30:00",
        recommendationCount: 10,
      },
      {
        postId: 117,
        boardId: boardId,
        title: "자주 묻는 질문 베스트 7",
        memberId: 12,
        createdAt: "2024-01-14 14:20:00",
        recommendationCount: 15,
      },
      {
        postId: 116,
        boardId: boardId,
        title: "오늘의 육아 꿀팁 공유합니다.",
        memberId: 7,
        createdAt: "2024-01-14 10:10:00",
        recommendationCount: 8,
      },
      {
        postId: 115,
        boardId: boardId,
        title: "우리 아이 첫 걸음마 뗐어요!",
        memberId: 2,
        createdAt: "2024-01-13 22:30:00",
        recommendationCount: 24,
      },
      {
        postId: 114,
        boardId: boardId,
        title: "이유식 레시피 추천 받습니다.",
        memberId: 15,
        createdAt: "2024-01-13 18:45:00",
        recommendationCount: 3,
      },
      {
        postId: 113,
        boardId: boardId,
        title: "주말에 아이랑 갈만한 곳 있나요?",
        memberId: 21,
        createdAt: "2024-01-13 15:20:00",
        recommendationCount: 12,
      },
      {
        postId: 112,
        boardId: boardId,
        title: "초보 아빠의 육아 일기 1일차",
        memberId: 33,
        createdAt: "2024-01-13 09:00:00",
        recommendationCount: 45,
      },
      {
        postId: 111,
        boardId: boardId,
        title: "커뮤니티 이용 규칙 안내",
        memberId: 1,
        createdAt: "2024-01-12 12:00:00",
        recommendationCount: 99,
      },
    ];

    return HttpResponse.json({
      code: "SUCCESS",
      message: "요청이 성공했습니다.",
      data: {
        items: allPosts,
        nextCursor: null
      }
    });
  }),

  // 게시글 상세 조회
  http.get('/api/v1/posts/:postId', ({ params }) => {
    const postId = Number(params.postId);
    return HttpResponse.json({
      code: "SUCCESS",
      message: "요청이 성공했습니다.",
      data: {
        postId: postId,
        boardId: 1,
        title: postId === 120 ? "24개월 음식 어디까지 오픈인가요?" : "MSW에서 불러온 게시글 제목",
        memberId: 3,
        createdAt: "2026-01-01 12:00:00",
        recommendationCount: 10,
        content: "우리 아이가 이제 24개월인데, 어른들이 먹는 음식을 어디까지 줘도 될지 고민이에요. 매운 거 빼고는 다 괜찮을까요? 선배 맘들의 조언 부탁드립니다!",
        lastEditedAt: "2026-01-01 12:00:00"
      }
    });
  }),

  // 댓글 목록 조회
  http.get('/api/v1/posts/:postId/comments', ({ params }) => {
    return HttpResponse.json({
      code: "SUCCESS",
      message: "요청이 성공했습니다.",
      data: {
        items: [
          {
            postCommentId: 1,
            memberId: 5,
            content: "저희 아이도 24개월인데 저는 간을 약하게 해서 다 먹이고 있어요!",
            createdAt: "2026-01-01 13:00:00",
            recommendationCount: 5,
            parentId: null
          },
          {
            postCommentId: 2,
            memberId: 7,
            content: "너무 자극적인 것만 아니면 괜찮지 않을까요?",
            createdAt: "2026-01-01 14:20:00",
            recommendationCount: 2,
            parentId: null
          }
        ]
      }
    });
  }),

  // 게시글 작성
  http.post('/api/v1/boards/:boardId/posts', async ({ params, request }) => {
    const { boardId } = params;
    const { title, content } = (await request.json()) as {
      title: string;
      content: string;
    };

    // 400: 입력값 오류
    if (!title || !content) {
      return HttpResponse.json(
        {
          code: "INVALID_INPUT_VALUE",
          message: "잘못된 입력값입니다.",
          data: null,
        },
        { status: 400 }
      );
    }

    // 404: 게시판 없음 (예시: boardId가 999일 때)
    if (boardId === "999") {
      return HttpResponse.json(
        {
          code: "BOARD_NOT_FOUND",
          message: "존재하지 않는 게시판입니다.",
          data: null,
        },
        { status: 404 }
      );
    }

    // 201: 성공
    return HttpResponse.json(
      {
        code: "SUCCESS",
        message: "요청이 성공했습니다.",
        data: {
          postId: 121,
        },
      },
      { status: 201 }
    );
  }),

  // 데일리 리포트 조회
  http.get('/api/v1/reports/daily', ({ request }) => {
    const url = new URL(request.url);
    const date = url.searchParams.get('date');

    return HttpResponse.json({
      code: "SUCCESS",
      message: "요청이 성공했습니다.",
      data: {
        date: date || "2026년 01월 30일",
        childName: "OO",
        status: "좋아요",
        keywords: ["#미술시간", "#자부심", "#친구들"],
        insight: "오늘 OO는 친구들과 사이좋게 놀며 매우 즐거운 하루를 보냈어요. 특히 미술 시간에 그린 그림에 대해 큰 자부심을 느끼고 있는 것 같습니다.",
        tip: "오늘 아이가 그린 그림에 대해 구체적으로 칭찬해주시면 아이의 자존감이 더 높아질 거예요!",
      }
    });
  }),

  // 먼슬리 리포트 조회
  http.get('/api/v1/reports/monthly', ({ request }) => {
    const url = new URL(request.url);
    const year = url.searchParams.get('year');
    const month = url.searchParams.get('month');

    // 1일부터 31일까지의 가짜 데이터 생성
    const reports: { [key: number]: any } = {};
    const statuses = ["좋아요", "보통이에요", "신나요", "피곤해요"];
    
    for (let i = 1; i <= 31; i++) {
      const status = statuses[i % statuses.length];
      reports[i] = {
        date: `${parseInt(month || "1")}월 ${i}일`,
        childName: "OO",
        status: status,
        keywords: ["#수영장", "#즐거움", "#친구들"],
        description: `오늘 OO는 ${year}년 ${month}월 ${i}일에 수영장에서 친구들과 함께 물놀이를 하며 정말 행복한 시간을 보냈어요. 처음에는 물을 조금 무서워하는 듯했지만, 금세 적응해서 잠수도 해보고 발차기도 씩씩하게 했답니다. 아이가 스스로 "나 이제 물이랑 친해졌어!"라고 말하며 뿌듯해하는 모습이 인상적이었어요.`,
        insight: `오늘 OO는 수영장에서의 경험을 이야기하며 매우 성취감을 느낀 것 같아요. 평소보다 대화에 활기가 넘쳤고, 자신의 즐거움을 부모님과 나누고 싶어 하는 마음이 엿보입니다.`,
        tip: `오늘 밤 잠들기 전, 수영장에서 가장 재미있었던 순간을 다시 한번 물어봐주세요!`,
      };
    }

    return HttpResponse.json({
      code: "SUCCESS",
      message: "요청이 성공했습니다.",
      data: {
        year: year,
        month: month,
        reports: reports
      }
    });
  }),
];
