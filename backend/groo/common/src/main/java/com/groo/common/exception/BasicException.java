package com.groo.common.exception;

import com.groo.common.error.ErrorCode;
import lombok.Getter;

@Getter
public class BasicException extends RuntimeException {

    private final ErrorCode errorCode;

    public BasicException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }
}
