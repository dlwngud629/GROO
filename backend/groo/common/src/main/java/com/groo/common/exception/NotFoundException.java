package com.groo.common.exception;

import com.groo.common.error.ErrorCode;

/**
 * 리소스 조회 실패 예외 (404)
 * - 회원, 게시글 등이 존재하지 않는 경우
 */
public class NotFoundException extends BasicException {
    
    public NotFoundException(ErrorCode errorCode) {
        super(errorCode);
    }
}
