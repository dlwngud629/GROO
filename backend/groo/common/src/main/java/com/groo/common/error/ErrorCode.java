package com.groo.common.error;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 프로젝트 전역에서 사용하는 에러 코드 관리 Enum
 * 3주 단기 프로젝트의 효율성을 위해 도메인별로 그룹화하여 관리합니다.
 */
@Getter
@AllArgsConstructor
public enum ErrorCode {

    // 1. 공통 (GLOBAL)
    INVALID_INPUT_VALUE(400, "잘못된 입력값입니다."),
    UNAUTHORIZED_ACCESS(401, "로그인이 필요한 서비스입니다."),
    FORBIDDEN_ACCESS(403, "접근 권한이 없습니다."),
    NOT_FOUND(404, "존재하지 않는 리소스입니다."),
    SERVER_ERROR(500, "서버 내부 오류입니다."),

    // 2. 인증 및 회원 (MEMBER / AUTH)
    MEMBER_NOT_FOUND(404, "존재하지 않는 회원입니다."),
    MEMBER_EMAIL_DUPLICATE(409, "이미 사용 중인 이메일입니다."),
    MEMBER_NICKNAME_DUPLICATE(409, "이미 사용 중인 닉네임입니다."),
    MEMBER_PASSWORD_MISMATCH(400, "비밀번호가 일치하지 않습니다."),
    SOCIAL_MEMBER_PASSWORD_FORBIDDEN(400, "소셜 로그인 회원은 비밀번호를 변경할 수 없습니다."),
    PARENT_PIN_INVALID(400, "부모 핀번호 검증에 실패했습니다."),
    EMAIL_CODE_INVALID(400, "인증 코드가 올바르지 않습니다."),
    EMAIL_CODE_EXPIRED(400, "인증 코드가 만료되었습니다."),
    EMAIL_NOT_VERIFIED(400, "이메일 인증이 완료되지 않았습니다."),

    // 카카오 관련
    KAKAO_TOKEN_INVALID(401, "유효하지 않은 카카오 토큰입니다."),
    KAKAO_API_ERROR(500, "카카오 인증 서버와의 통신에 실패했습니다."),
    KAKAO_NEED_SIGNUP(409, "추가 회원가입이 필요합니다."),

    // JWT 토큰 관련
    TOKEN_EXPIRED(401, "토큰이 만료되었습니다. 다시 로그인해주세요."),
    TOKEN_INVALID(401, "유효하지 않은 토큰입니다."),
    REFRESH_TOKEN_NOT_FOUND(401, "Refresh Token을 찾을 수 없습니다."),
    REFRESH_TOKEN_EXPIRED(401, "Refresh Token이 만료되었습니다."),

    // 3. 정책 (POLICY)
    POLICY_NOT_FOUND(404, "해당 정책을 찾을 수 없습니다."),
    ALREADY_SCRAPPED(400, "이미 스크랩한 정책입니다."),
    NOT_SCRAPPED(400, "스크랩하지 않은 정책입니다."),

    // 4. AI 대화 및 리포트 (CHAT / REPORT)
    CHAT_SESSION_NOT_FOUND(404, "진행 중인 대화 세션이 없습니다."),
    AI_CONNECTION_FAILED(500, "AI 음성 서비스 연결에 실패했습니다."),
    REPORT_NOT_FOUND(404, "리포트 상세 내역을 찾을 수 없습니다."),

    // 5. 커뮤니티 및 일정 (COMMUNITY / EVENT)
    BOARD_NOT_FOUND(404, "존재하지 않는 게시판입니다."),
    POST_NOT_FOUND(404, "존재하지 않는 게시글입니다."),
    COMMENT_NOT_FOUND(404, "존재하지 않는 댓글입니다."),
    UNAUTHORIZED_POST_ACCESS(403, "해당 게시글의 수정/삭제 권한이 없습니다."),
    EVENT_NOT_FOUND(404, "등록된 일정을 찾을 수 없습니다."),

    // 6. 파일 (FILE)
    FILE_SIZE_EXCEEDED(400, "파일 용량이 10MB를 초과했습니다."),
    FILE_UPLOAD_FAIL(500, "파일 업로드에 실패했습니다."),
    INVALID_FILE_TYPE(400, "지원하지 않는 파일 형식입니다."),

    // 7. 아이 관리 (CHILD)
    CHILD_NOT_FOUND(404, "존재하지 않는 아이입니다."),
    CHILD_ACCESS_DENIED(403, "해당 아이에 대한 접근 권한이 없습니다.");

    private final int status; // HttpStatus 객체 대신 int 사용 (common 모듈의 순수성 유지)
    private final String message;

}