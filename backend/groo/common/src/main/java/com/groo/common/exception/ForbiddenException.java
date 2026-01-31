package com.groo.common.exception;

import com.groo.common.error.ErrorCode;

/**
 * 권한 부족 예외 (403)
 * - 로그인은 했으나 해당 리소스에 접근 권한이 없는 경우
 */
public class ForbiddenException extends BasicException {
    
    public ForbiddenException(ErrorCode errorCode) {
        super(errorCode);
    }
}
