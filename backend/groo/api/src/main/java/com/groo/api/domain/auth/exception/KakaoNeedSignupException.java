package com.groo.api.domain.auth.exception;

import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import lombok.Getter;

@Getter
public class KakaoNeedSignupException extends BasicException {

    private final String email;
    private final String providerId;

    public KakaoNeedSignupException(String email, String providerId) {
        super(ErrorCode.KAKAO_NEED_SIGNUP);
        this.email = email;
        this.providerId = providerId;
    }
}
