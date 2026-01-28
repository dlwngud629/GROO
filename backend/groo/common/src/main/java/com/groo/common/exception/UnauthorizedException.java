package com.groo.common.exception;

import com.groo.common.error.ErrorCode;

/**
 * 인증 실패 예외 (401)
 * - JWT 토큰이 유효하지 않거나 만료된 경우
 */
public class UnauthorizedException extends BasicException {
    
    public UnauthorizedException(ErrorCode errorCode) {
        super(errorCode);
    }
}
