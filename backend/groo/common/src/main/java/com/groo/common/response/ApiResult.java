package com.groo.common.response;

import com.groo.common.error.ErrorCode;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ApiResult<T> {

    private String code;
    private String message;
    private T data;

    // success
    // 1. 기본 메세지만 반환
    public static <T> ApiResult<T> success() {
    	return new ApiResult<>("SUCCESS", "요청이 성공했습니다.", null);
    }

    // 2. 메세지만 반환
    public static <T> ApiResult<T> success(String message) {
    	return new ApiResult<>("SUCCESS", message, null);
    }

    // 3. 기본 메세지 + 데이터 반환
    public static <T> ApiResult<T> success(T data) {
        return new ApiResult<>("SUCCESS", "요청이 성공했습니다.", data);
    }

    // 4. 데이터와 메시지 둘 다 반환
    public static <T> ApiResult<T> success(String message, T data) {
    	return new ApiResult<>("SUCCESS", message, data);
    }

    // error
    // 5. 에러코드 + 메세지 반환
    public static <T> ApiResult<T> error(String errorCode, String message) {
        return new ApiResult<>(errorCode, message, null);
    }

    // 6. 에러코드 기반 기본 메시지 반환
    public static <T> ApiResult<T> error(ErrorCode errorCode) {
        return new ApiResult<>(errorCode.name(), errorCode.getMessage(), null);
    }

    // 7. 에러코드 + 커스텀 메시지 반환
    public static <T> ApiResult<T> error(ErrorCode errorCode, String message) {
        return new ApiResult<>(errorCode.name(), message, null);
    }
}
